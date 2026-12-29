from django.urls import path
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.domain import rows
from core.http import operation, private

from .models import Job, Part, Source, Subject, Summary
from .service import write


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def library(request):
    return private(
        Response(
            dict(
                subjects=rows(Subject.objects.order_by("position", "created")),
                parts=rows(Part.objects.order_by("position", "created")),
                sources=rows(Source),
                summaries=rows(Summary.objects.order_by("-created")),
                jobs=rows(Job.objects.order_by("-created")[:50], "args"),
            )
        )
    )


urlpatterns = [path("library", library), path("change", operation(write))]
