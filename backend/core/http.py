import hashlib
import json
import uuid
from functools import wraps

from django.core.exceptions import ObjectDoesNotExist, ValidationError
from django.db import IntegrityError, transaction
from django.http import Http404
from django.utils.cache import add_never_cache_headers
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view
from rest_framework.exceptions import APIException
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response
from rest_framework.views import exception_handler

from .models import Audit, Owner, Receipt


class Conflict(APIException):
    status_code = 409
    default_detail = "This record changed. Reload before editing."


def errors(exc, context):
    if isinstance(exc, ObjectDoesNotExist):
        return Response({"detail": "Record unavailable."}, 404)
    if isinstance(exc, (ValidationError, ValueError, KeyError, TypeError)):
        return Response(
            {
                "detail": "Please check the submitted values.",
                "errors": getattr(exc, "messages", []),
            },
            400,
        )
    if isinstance(exc, IntegrityError):
        return Response(
            {"detail": "That change conflicts with an existing record."}, 409
        )
    return exception_handler(exc, context)


def locked(model, data):
    try:
        row = model.objects.select_for_update().get(pk=data["id"])
    except model.DoesNotExist:
        raise Http404
    if data.get("version") != row.version:
        raise Conflict()
    row.version += 1
    return row


def operation(fn):
    """Serialize short domain writes per installation and replay identical retries."""

    @extend_schema(request=OpenApiTypes.OBJECT, responses=OpenApiTypes.OBJECT)
    @api_view(["POST"])
    @wraps(fn)
    def run(request, **kwargs):
        data = request.data
        if not isinstance(data, dict):
            raise ValueError
        key = uuid.UUID(request.headers.get("Idempotency-Key", ""))
        digest = hashlib.sha256(
            json.dumps([request.path, data], sort_keys=True).encode()
        ).hexdigest()
        with transaction.atomic():
            owner = Owner.objects.select_for_update().get(pk=request.user.pk)
            receipt = Receipt.objects.filter(pk=key).first()
            if receipt:
                if digest != receipt.digest:
                    raise Conflict("Request ID already used")
                return Response(receipt.result)
            result = fn(owner, data, **kwargs) or {}
            result = json.loads(JSONRenderer().render(result))
            Receipt.objects.create(id=key, digest=digest, result=result)
            Audit.objects.create(action=fn.__name__)
            return Response(result)

    return run


def private(response):
    add_never_cache_headers(response)
    return response
