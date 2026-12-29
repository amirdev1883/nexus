from django.urls import path
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.http import operation, private

from .service import snapshot, write


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def history(r):
    return private(Response(snapshot(outline=r.query_params.get("view") == "outline")))


urlpatterns = [path("history", history), path("change", operation(write))]
