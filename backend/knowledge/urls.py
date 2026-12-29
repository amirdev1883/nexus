from django.shortcuts import get_object_or_404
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
    outline = request.query_params.get("view") == "outline"
    return private(
        Response(
            dict(
                subjects=rows(Subject.objects.order_by("position", "created")),
                parts=rows(Part.objects.order_by("position", "created")),
                sources=rows(Source, *("text",) if outline else ()),
                summaries=rows(
                    Summary.objects.order_by("-created"),
                    *("text", "diagram", "sources") if outline else (),
                ),
                jobs=rows(Job.objects.order_by("-created")[:50], "args"),
            )
        )
    )


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def source(request, pk):
    return private(Response(get_object_or_404(Source.objects.values(), pk=pk)))


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def summary(request, pk):
    version = get_object_or_404(Summary.objects.values(), pk=pk)
    titles = {
        str(pk): title
        for pk, title in Source.objects.filter(
            part_id=version["part_id"], id__in=version["sources"]
        ).values_list("id", "title")
    }
    version["references"] = [
        dict(id=key, number=n, title=titles[key])
        for n, key in enumerate(version["sources"], 1)
        if key in titles
    ]
    return private(Response(version))


urlpatterns = [
    path("library", library),
    path("sources/<uuid:pk>", source),
    path("summaries/<uuid:pk>", summary),
    path("change", operation(write)),
]
