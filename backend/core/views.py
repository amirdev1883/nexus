import hashlib
from datetime import time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.db import connection, transaction
from django.http import FileResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils.timezone import now
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .http import Conflict, operation, private
from .models import Audit, Upload


def health(request):
    with connection.cursor() as c:
        c.execute("SELECT 1 FROM core_owner LIMIT 1")
    available = settings.MEDIA_ROOT.is_dir()
    if settings.ENV in ("production", "recovery"):
        available = available and (settings.MEDIA_ROOT / ".storage").is_file()
    return JsonResponse(
        {"status": "ok" if available else "storage unavailable"},
        status=200 if available else 503,
    )


def index(request):
    return private(
        FileResponse((settings.WEB / "index.html").open("rb"), content_type="text/html")
    )


def profile(o):
    return dict(
        name=o.username,
        zone=o.zone,
        boundary=str(o.boundary)[:5],
        preferences=o.preferences,
        version=o.version,
    )


@ensure_csrf_cookie
@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
@permission_classes([AllowAny])
def session(r):
    return private(Response(profile(r.user) if r.user.is_authenticated else {}))


@extend_schema(request=OpenApiTypes.OBJECT, responses=OpenApiTypes.OBJECT)
@api_view(["POST"])
@permission_classes([AllowAny])
@transaction.atomic
@csrf_protect
def sign_in(r):
    # One owner on one laptop. Serialize attempts across Gunicorn processes.
    from .models import Owner

    Owner.objects.select_for_update().first()
    failures = Audit.objects.filter(
        action="failed_login", created__gt=now() - timedelta(minutes=1)
    )
    if failures.count() >= 6:
        return Response(
            {"detail": "Too many unsuccessful attempts. Retry in one minute."},
            429,
            headers={"Retry-After": "60"},
        )
    user = authenticate(
        r, username=r.data.get("username"), password=r.data.get("password")
    )
    if not user:
        Audit.objects.create(action="failed_login")
        return Response({"detail": "Invalid login."}, 403)
    login(r, user)
    Audit.objects.create(action="login")
    return Response(profile(user))


@extend_schema(request=None, responses=OpenApiTypes.OBJECT)
@api_view(["POST"])
def sign_out(r):
    logout(r)
    return Response({})


@operation
def preferences(o, d):
    if d["version"] != o.version:
        raise Conflict()
    try:
        ZoneInfo(d["zone"])
    except ZoneInfoNotFoundError:
        raise ValidationError("Unknown timezone")
    o.zone = d["zone"]
    o.boundary = time.fromisoformat(d["boundary"])
    if o.boundary.tzinfo or o.boundary.second or o.boundary.microsecond:
        raise ValueError
    p = d["preferences"]
    if not isinstance(p, dict) or len(str(p)) > 12000:
        raise ValueError
    for key, maximum in (("displayName", 80), ("background", 1500), ("location", 100)):
        if not isinstance(p.get(key, ""), str) or len(p.get(key, "")) > maximum:
            raise ValidationError("Profile field exceeds its limit.")
    for flag in (
        "pauseAI",
        "pauseReports",
        "pauseFeeds",
        "shareMaterials",
        "shareSchedule",
    ):
        if not isinstance(p.get(flag, False), bool):
            raise ValidationError("Choose a valid background and sharing policy.")
    if p.get("backupHours", 24) not in (6, 12, 24) or not isinstance(
        p.get("allowPlainExport", True), bool
    ):
        raise ValidationError("Select a supported backup interval and export setting.")
    if (
        p.get("quality", "Balanced") not in ("Eco", "Balanced", "High")
        or p.get("masteryWindow", 5) not in (3, 5, 10)
        or type(p.get("masteryWindow", 5)) is not int
        or not isinstance(p.get("intervals", ""), str)
        or not 1 <= int(p.get("quizCount", 5)) <= 20
    ):
        raise ValidationError("Check your revision defaults.")
    if "reportTime" in p:
        when = time.fromisoformat(p["reportTime"])
        if when.tzinfo or when.second or when.microsecond:
            raise ValueError
    if not isinstance(p.get("hide", []), list) or {
        "Dashboard",
        "Settings",
    }.intersection(p.get("hide", [])):
        raise ValueError
    if (
        type(p.get("studyMinutes", 0)) is not int
        or not 0 <= p.get("studyMinutes", 0) <= 1440
    ):
        raise ValidationError("Set available minutes from zero through 1,440.")
    if not 5 <= int(p.get("readingMinutes", 10)) <= 30:
        raise ValidationError("Choose 5 to 30 reading minutes.")
    intervals = [int(x) for x in p.get("intervals", "1,3,7,14,30").split(",")]
    if not (
        1 <= len(intervals) <= 12
        and 1 <= min(intervals) <= max(intervals) <= 365
        and intervals == sorted(set(intervals))
    ):
        raise ValidationError(
            "Use increasing, comma-separated day intervals from 1 through 365."
        )
    if p.get("tone", "Balanced") not in (
        "Balanced",
        "Socratic",
        "Direct",
        "Encouraging",
    ):
        raise ValueError
    o.preferences = p
    o.version += 1
    o.save()


def file_path(row):
    return settings.MEDIA_ROOT / str(row.pk)


@extend_schema(request=OpenApiTypes.BINARY, responses=OpenApiTypes.OBJECT)
@api_view(["POST"])
@transaction.atomic
def upload(r):
    f = r.FILES["file"]
    if not 0 < f.size <= 12 * 1024**2 or len(f.name) > 180:
        raise ValidationError("Choose a file up to 12 MiB.")
    b = f.read()
    ext = f.name.split(".")[-1].lower()
    if ext in ("txt", "md", "py", "csv", "vtt"):
        b.decode()
    elif not any(
        ext == x and b.startswith(prefix)
        for x, prefix in (
            ("pdf", b"%PDF-"),
            ("docx", b"PK"),
            ("png", b"\x89PNG"),
            ("jpg", b"\xff\xd8"),
            ("jpeg", b"\xff\xd8"),
        )
    ):
        raise ValidationError("Unsupported file.")
    row = Upload.objects.create(
        name=f.name, size=f.size, digest=hashlib.sha256(b).hexdigest()
    )
    with file_path(row).open("xb") as out:
        out.write(b)
    return Response({"id": row.id, "name": row.name})


@extend_schema(responses=OpenApiTypes.BINARY)
@api_view(["GET"])
def download(r, pk):
    row = get_object_or_404(Upload, id=pk)
    return private(
        FileResponse(
            file_path(row).open("rb"),
            as_attachment=True,
            filename=row.name,
            content_type="application/octet-stream",
        )
    )
