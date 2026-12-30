from django.urls import path
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.http import operation, private

from .service import snapshot, write


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def history(r):
    query = r.query_params
    view = query.get("view")
    if view not in {"review", "saved", "quiz"}:
        return private(Response(snapshot(outline=view == "outline")))
    return private(
        Response(
            page(
                snapshot(outline=True),
                view,
                query.get("attempt", ""),
                max(0, int(query.get("offset", 0))),
            )
        )
    )


def page(state: dict, view: str, focus: str, offset: int) -> dict:
    """Project after grading so visibility and pagination cannot alter scores."""
    attempts = state["attempts"]
    result = {
        **state,
        "attempts": [],
        "parts": [
            {k: v for k, v in p.items() if k != "history"} for p in state["parts"]
        ],
    }
    if view == "saved":
        bookmarks = {}
        for a in attempts:
            for item in a["items"]:
                if item["answered"] and item["question"]["saved"]:
                    key = item["question_id"]
                    if (
                        key not in bookmarks
                        or item["answered"] > bookmarks[key]["answered"]
                    ):
                        bookmarks[key] = item
        result["saved"] = list(bookmarks.values())
    if view == "quiz":
        limit = 25
        # If a previously valid page disappears, the nearest non-empty page wins.
        offset = min(offset, max(0, (len(attempts) - 1) // limit * limit))
        visible = attempts[offset : offset + limit]
        result.update(
            offset=offset,
            more=offset + limit < len(attempts),
            index=[
                {k: a[k] for k in ("id", "created", "mode", "score", "finished")}
                for a in visible
            ],
        )
        if visible:
            current = next((a for a in attempts if str(a["id"]) == focus), visible[0])
            result["attempts"] = [current]
            result["previous"] = next(
                (
                    a["score"]
                    for a in attempts
                    if a["part_id"] == current["part_id"]
                    and a["created"] < current["created"]
                    and a["mode"] == current["mode"]
                    and a["finished"]
                    and a["score"] is not None
                ),
                None,
            )
    return result


urlpatterns = [path("history", history), path("change", operation(write))]
