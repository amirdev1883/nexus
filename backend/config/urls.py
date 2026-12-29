from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView

from core import views as v
from core.insights import insights, search

api = [
    path("extras/", include("extras.urls")),
    path("insights", insights),
    path("search", search),
    path("coaching/", include("coaching.urls")),
    path("revision/", include("revision.urls")),
    path("knowledge/", include("knowledge.urls")),
    path("planning/", include("planning.urls")),
    path("auth/session", v.session),
    path("auth/login", v.sign_in),
    path("auth/logout", v.sign_out),
    path("preferences", v.preferences),
    path("uploads", v.upload),
    path("uploads/<uuid:pk>", v.download),
    path("schema", SpectacularAPIView.as_view()),
]
urlpatterns = [
    path("", v.index),
    path("health", v.health),
    path("api/v1/", include(api)),
]
