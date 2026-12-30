from datetime import datetime, time, timedelta
from statistics import mean
from zoneinfo import ZoneInfo

from django.utils.timezone import now
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from coaching.models import Recommendation
from planning.service import personal_date
from planning.service import snapshot as planning
from revision.evidence import daily_evidence
from revision.service import snapshot as learning

from .http import private


def milestones(study: dict) -> list[tuple[str, int, int]]:
    # Count distinct questions improved through later practice. A regrade
    # replaces earlier evidence and never constitutes a second answer.
    answers = {}
    difficult = 0
    for attempt in study["attempts"]:
        if not attempt["last_finished"]:
            continue
        hard = []
        for item in attempt["items"]:
            if (
                item["points"] is None
                or not item["answered"]
                or item["answered"] > attempt["last_finished"]
            ):
                continue
            answers.setdefault(item["question_id"], []).append(
                (item["answered"], item["points"])
            )
            if item["question"]["difficulty"] == "Hard":
                hard.append(item["points"])
        if hard and attempt["mode"] != "practice" and mean(hard) >= 80:
            difficult += 1
    recovered = 0
    for history in answers.values():
        latest, score = max(history)
        if score == 100 and any(mark < 100 and when < latest for when, mark in history):
            recovered += 1
    improving = 0
    for p in study["parts"]:
        recalls = [h["score"] for h in p["history"] if h["mode"] == "recall"]
        if len(recalls) > 1 and recalls[0] > recalls[1]:
            improving += 1
    return [
        ("Second chance · correct a missed question", recovered, 1),
        ("Hard mode · average 80% on hard items", difficult, 1),
        ("Recall gain · improve a delayed score", improving, 1),
    ]


def aggregate(owner):
    from extras.models import Article
    from extras.service import reminders

    plan = planning(owner)
    study = learning(outline=True)
    daily = {
        d["date"]: {**d, "work": [], "scores": [], "awards": []} for d in plan["days"]
    }
    by_id = {d["id"]: d for d in daily.values()}
    for a in plan["activities"]:
        if not a["corrected"]:
            day = by_id[a["day_id"]]
            day["work"].append(a)
    earned = set()
    for result in daily_evidence(owner, study):
        date = result["date"]
        d = daily.setdefault(
            date,
            dict(date=date, rest=False, progress=None, work=[], scores=[], awards=[]),
        )
        d["scores"].append(result["score"])
        d.setdefault("assessments", []).append(
            dict(id=result["id"], score=result["score"], mode=result["mode"])
        )
        for part_id, marks in result["marks"].items():
            key = (date, part_id)
            if key in earned:
                continue
            earned.add(key)
            points = (
                10
                + int(round(mean(marks)) >= 80) * 5
                + int(result["mode"] == "recall") * 5
            )
            d["awards"].append(
                dict(
                    source=result["id"],
                    part=part_id,
                    points=points,
                    reason=result["mode"],
                )
            )
    for d in daily.values():
        for a in [a for a in d["work"] if a["step_id"]][:5]:
            d["awards"].append(dict(source=a["id"], points=5, reason=a["title"]))
        if d["progress"] == 100 and not d["rest"]:
            d["awards"].append(dict(source=d["id"], points=10, reason="Daily plan"))
        available = 75
        for award in d["awards"]:
            award["points"] = min(available, award["points"])
            available -= award["points"]
        d["xp"] = 75 - available
        d["minutes"] = sum(a["minutes"] for a in d["work"])
        d["quiz"] = round(mean(d["scores"])) if d["scores"] else None
    streak = 0
    date = personal_date(owner)
    while date in daily:
        d = daily[date]
        if not d["rest"]:
            if d["work"] or d["scores"]:
                streak += 1
            elif date != personal_date(owner):
                break
        date -= timedelta(days=1)
    xp = sum(d["xp"] for d in daily.values())
    parts = study["parts"]
    values = [p["mastery"] for p in parts if p["count"]]
    due = sorted([p for p in parts if p["due"]], key=lambda p: p["due"])
    today = next(day["date"] for day in plan["days"] if day["id"] == plan["today"])
    local = now().astimezone(ZoneInfo(owner.zone))
    alerts = reminders(owner)
    for task in plan["tasks"]:
        if (
            task["day_id"] != plan["today"]
            or task["completion"]
            or task["archived"]
            or not task["deadline"]
        ):
            continue
        deadline = datetime.combine(today, task["deadline"], local.tzinfo)
        if task["deadline"] < time.fromisoformat(str(owner.boundary)):
            deadline += timedelta(days=1)
        if task["reminder"] is not None and local >= deadline - timedelta(
            minutes=task["reminder"]
        ):
            alerts.append(f"Due {deadline:%H:%M} · {task['title']}")
    upcoming = sorted(
        [
            s
            for s in plan["steps"] + plan["goals"]
            if not s["archived"]
            and not s.get("completion")
            and s["target"]
            and s["target"] >= today
        ],
        key=lambda s: s["target"],
    )
    recent = [d for d in daily.values() if 0 <= (today - d["date"]).days < 7]
    awards = [
        dict(
            title="Daily mission · log a session",
            value=len(daily[today]["work"]),
            goal=1,
        ),
        dict(
            title="Weekly challenge · study on three days",
            value=sum(bool(d["work"] or d["scores"]) for d in recent),
            goal=3,
        ),
    ] + [
        dict(title=label, value=value, goal=goal)
        for label, value, goal in [
            ("First step", sum(len(d["work"]) for d in daily.values()), 1),
            ("In rhythm", streak, 3),
            ("Scholar", sum(p["count"] for p in parts), 5),
            ("Long memory", sum(p["retention"] is not None for p in parts), 3),
            ("Trailblazer", xp, 250),
            *milestones(study),
        ]
    ]
    return dict(
        algorithm="insights-v2",
        best=max(
            (
                dict(date=d["date"], minutes=d["minutes"])
                for d in daily.values()
                if d["minutes"]
            ),
            key=lambda d: (d["minutes"], d["date"]),
            default=None,
        ),
        headlines=[
            row
            for category in ("Cybersecurity", "Technology")
            for row in Article.objects.filter(read=False, category=category)
            .order_by("-created")
            .values("title", "category")[:2]
        ],
        reminders=alerts,
        deadlines=[str(s["target"]) + " · " + s["title"] for s in upcoming[:4]],
        goals=[
            dict(id=g["id"], title=g["title"], progress=g["progress"])
            for g in plan["goals"]
        ],
        days=sorted(daily.values(), key=lambda d: d["date"]),
        parts=parts,
        mastery=round(mean(values)) if values else None,
        assessed=len(values),
        xp=xp,
        streak=streak,
        level=1 + xp // 100,
        awards=awards,
        next=due[0] if due else None,
        proposals=list(
            Recommendation.objects.filter(decision="Proposed")
            .order_by("-created")
            .values_list("title", flat=True)[:3]
        ),
    )


@extend_schema(responses=OpenApiTypes.OBJECT)
@api_view(["GET"])
def insights(r):
    result = aggregate(r.user)
    if r.query_params.get("view") == "reward":
        target = r.query_params.get("attempt")
        points = sum(
            award["points"]
            for d in result["days"]
            for award in d["awards"]
            if str(award["source"]) == target and "part" in award
        )
        return private(Response({"points": points}))
    if r.query_params.get("view") == "week":
        today = personal_date(r.user)
        result["latest_score"] = next(
            (d["scores"][-1] for d in reversed(result["days"]) if d["scores"]), None
        )
        result["days"] = [
            {
                "date": d["date"],
                "minutes": d["minutes"],
                "sessions": len(d["work"]),
                "progress": d.get("progress"),
                "rest": d["rest"],
            }
            for d in result["days"]
            if 0 <= (today - d["date"]).days < 7
        ]
        if result["next"]:
            result["next"] = {
                key: result["next"][key] for key in ("id", "title", "due")
            }
        result["part_count"] = len(result.pop("parts"))
        result.pop("goals")
    return private(Response(result))


@extend_schema(request=OpenApiTypes.OBJECT, responses=OpenApiTypes.OBJECT)
@api_view(["POST"])
def search(r):
    from extras.models import Article, Challenge, Event
    from knowledge.models import Part, Subject
    from planning.models import Activity, Goal, Task

    result = []
    term = str(r.data.get("term", "")).strip()[:150]
    if term:
        for model, page in [
            (Subject, "Subjects"),
            (Part, "Subjects"),
            (Goal, "Side Goals"),
            (Activity, "History"),
            (Task, "History"),
            (Event, "Calendar"),
            (Challenge, "CTF Progress"),
            (Article, "News"),
        ]:
            candidates = model.objects.filter(title__icontains=term)
            if model in (Activity, Task):
                candidates = candidates.select_related("day")
            for item in candidates[:8]:
                result.append(
                    dict(
                        title=item.title,
                        page="Main Goal" if getattr(item, "main", False) else page,
                        id=item.id,
                        date=item.day.date
                        if model in (Activity, Task)
                        else getattr(item, "date", None),
                        category=model._meta.model_name,
                    )
                )
    return private(Response(result))
