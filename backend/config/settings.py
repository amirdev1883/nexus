import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
ENV = os.environ["NEXUS_ENV"]
if ENV not in ("development", "test", "production", "recovery"):
    raise ValueError("Unknown installation type")
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]
ROOT_URLCONF = "config.urls"
INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "rest_framework",
    "drf_spectacular",
    "core",
    "extras",
    "coaching",
    "revision",
    "knowledge",
    "planning",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("POSTGRES_DB", "nexus"),
        "USER": "nexus",
        "PASSWORD": os.environ["POSTGRES_PASSWORD"],
        "HOST": os.environ.get("POSTGRES_HOST", "db"),
    }
}
AUTH_USER_MODEL = "core.Owner"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation." + name}
    for name in (
        "MinimumLengthValidator",
        "CommonPasswordValidator",
        "NumericPasswordValidator",
        "UserAttributeSimilarityValidator",
    )
]
MEDIA_ROOT = Path(os.environ["NEXUS_MEDIA_STORAGE"])
BACKUPS = Path(os.environ["NEXUS_BACKUP_STORAGE"])
WEB = BASE_DIR.parent / "frontend/dist"
WHITENOISE_ROOT = WEB
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
SESSION_COOKIE_SAMESITE = CSRF_COOKIE_SAMESITE = "Strict"
SESSION_COOKIE_NAME = "nexus_session"
CSRF_COOKIE_NAME = "nexus_csrf"
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication"
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "core.http.errors",
}
SPECTACULAR_SETTINGS = {
    "TITLE": "NEXUS",
    "VERSION": "1",
    "SERVE_PERMISSIONS": ["rest_framework.permissions.IsAuthenticated"],
}
FILE_UPLOAD_MAX_MEMORY_SIZE = 1048576
DATA_UPLOAD_MAX_MEMORY_SIZE = 8 * 1048576
USE_TZ = True
TIME_ZONE = "UTC"
