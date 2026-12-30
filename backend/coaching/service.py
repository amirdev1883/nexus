from datetime import datetime, time, timedelta
from statistics import mean
from zoneinfo import ZoneInfo

from django.db import transaction
from django.db.models import Sum
from django.utils.timezone import now
from rest_framework.exceptions import ValidationError

from core.domain import require, rows, save
from core.http import locked
from core.models import Owner
from knowledge import ai
from knowledge.models import Job
from planning.models import Activity, Task
from planning.service import personal_date, today
from planning.service import snapshot as plan
from revision.evidence import daily_evidence
from revision.service import snapshot as study

from .models import Memory, Message, Recommendation, Report, Thread


def metrics(owner, start, end):
    p = plan(owner)
    days = [d for d in p["days"] if start <= d["date"] <= end]
    ids = {d["id"] for d in days}
    scores = [
        d["progress"] for d in days if d["progress"] is not None and not d["rest"]
    ]
    activities = [
        a for a in p["activities"] if not a["corrected"] and a["day_id"] in ids
    ]
    state = study(outline=True)
    evidence = [e for e in daily_evidence(owner, state) if start <= e["date"] <= end]
    attempts = [e["score"] for e in evidence]
    from extras.models import Challenge

    tasks = [t for t in p["tasks"] if t["day_id"] in ids and not t["archived"]]
    current = personal_date(owner)
    goals = [g for g in p["goals"] if not g["archived"]]

    def progress(main):
        measured = [
            g["progress"]
            for g in goals
            if g["main"] == main and g["progress"] is not None
        ]
        return round(mean(measured)) if measured else None

    mastery = [p["mastery"] for p in state["parts"] if p["mastery"] is not None]
    accepted = set(
        Recommendation.objects.filter(task__day_id__in=ids).values_list(
            "task_id", flat=True
        )
    )
    return {
        "At report creation · main goal %": progress(True),
        "At report creation · side goals mean %": progress(False),
        "At report creation · mastery %": round(mean(mastery)) if mastery else None,
        "At report creation · due for review": sum(
            bool(p["due"] and p["due"] <= now()) for p in state["parts"]
        ),
        "At report creation · unassessed parts": sum(
            not p["count"] for p in state["parts"]
        ),
        "At report creation · daily minutes available": owner.preferences.get(
            "studyMinutes"
        )
        or None,
        "At report creation · targets within 7 days": sum(
            bool(s["target"] and current <= s["target"] < current + timedelta(days=7))
            for s in goals + p["steps"]
            if not s["archived"]
            and not s.get("completion")
            and s.get("progress") != 100
        ),
        "Recommendations accepted": len(accepted),
        "Recommendations followed": sum(a["task_id"] in accepted for a in activities),
        "Required completed": sum(
            bool(t["completion"]) for t in tasks if not t["optional"]
        ),
        "Required open": sum(not t["completion"] for t in tasks if not t["optional"]),
        "Goal activities": sum(bool(a["goal_id"]) for a in activities),
        "External practice": Challenge.objects.filter(
            date__range=(start, end), archived=False
        ).count(),
        "Below 80%": sum(score < 80 for score in attempts),
        "Incorrect or partial answers": sum(e["misses"] for e in evidence),
        "Reviewed parts": len({part for e in evidence for part in e["marks"]}),
        "Recalled parts": len(
            {part for e in evidence if e["mode"] == "recall" for part in e["marks"]}
        ),
        "Recorded days": len(days),
        "Required %": round(sum(scores) / len(scores)) if scores else None,
        "Activities": len(activities),
        "Logged minutes": sum(a["minutes"] for a in activities),
        "Quiz attempts": len(attempts),
        "Quiz %": round(sum(attempts) / len(attempts)) if attempts else None,
    }


def tick(instant=None):
    owner = Owner.objects.first()
    if not owner or owner.preferences.get("pauseReports") is True:
        return
    moment = instant or now()
    current = personal_date(owner, moment)
    first = personal_date(owner, owner.date_joined)
    when = time.fromisoformat(owner.preferences.get("reportTime", "06:00"))
    target = datetime.combine(current, when, ZoneInfo(owner.zone))
    if when < owner.boundary:
        target += timedelta(days=1)
    if moment < target:
        current -= timedelta(days=1)
    if current <= first:
        return
    last = Report.objects.filter(period="Daily").order_by("-end").first()
    date = max(first, last.end + timedelta(days=1) if last else first)
    # Only the latest period can request AI automatically after a long sleep.
    # Bound wake-up work. The next sweep resumes at the last committed day.
    limit = min(current, date + timedelta(days=31))
    while date < limit:
        periods = [("Daily", date)]
        if date.weekday() == 6:
            periods.append(("Weekly", date - timedelta(days=6)))
        if (date + timedelta(days=1)).day == 1:
            periods.append(("Monthly", date.replace(day=1)))
        with transaction.atomic():
            for period, start in periods:
                report, new = Report.objects.get_or_create(
                    period=period,
                    start=start,
                    defaults={"end": date, "metrics": metrics(owner, start, date)},
                )
                if (
                    new
                    and date == current - timedelta(days=1)
                    and owner.preferences.get("automaticCoach") is True
                ):
                    try:
                        ai.queue("coach", report=str(report.pk))
                    except ValidationError:
                        pass
        date += timedelta(days=1)


REPORT_SECTIONS = {
    "accomplishments": "Accomplishments",
    "meaning": "Significance of the evidence",
    "strengths": "Strengths",
    "weaknesses": "Weaknesses",
    "neglected": "Neglected subjects",
    "gaps": "Knowledge gaps",
    "revision": "Revision topics",
    "priorities": "Priorities",
    "duration": "Suggested minutes",
    "tomorrow": "Tomorrow’s plan",
    "strategy": "Strategy adjustments",
}


def coach(job):
    r = Report.objects.get(id=job.args["report"])
    if r.interpretation:
        return
    result = ai.generate(
        job,
        "Analyze only these measurements. Separate current context from the measured period. "
        "Distinguish absent data from missed work. Explain accomplishments, strengths, gaps and any evidence of neglected work. "
        "Suggest revision priorities, realistic next-day actions within available minutes and strategy changes with reasons. "
        "Do not invent topics, claim causation or assume readiness. Say insufficient evidence explicitly for every unsupported section. Give minutes only if a budget is known.",
        r.metrics,
        ai.obj(
            **dict.fromkeys(
                REPORT_SECTIONS, {**ai.text, "maxLength": 2200, "pattern": r"\S"}
            ),
            tasks={
                "type": "array",
                "items": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 180,
                    "pattern": r"\S",
                },
                "uniqueItems": True,
                "maxItems": 5,
            },
        ),
    )
    with transaction.atomic():
        if Report.objects.filter(id=r.pk, interpretation="").update(
            interpretation="\n\n".join(
                f"### {label}\n\n{result[key]}"
                for key, label in REPORT_SECTIONS.items()
            )
        ):
            for title in result["tasks"]:
                Recommendation.objects.create(report=r, title=title)


def mentor(job):
    msg = Message.objects.get(id=job.args["message"])
    owner = Owner.objects.get()
    context = {
        "conversation": list(
            reversed(
                list(
                    msg.thread.message_set.filter(
                        partial=False, created__lte=msg.created
                    )
                    .order_by("-created")
                    .values("role", "text")[:12]
                )
            )
        )
    }
    if owner.preferences.get("shareMemory") is True:
        context["memory"] = list(
            Memory.objects.exclude(text="").values_list("text", flat=True)[:20]
        )
    if owner.preferences.get("sharePlan") is True:
        d = today(owner)
        context["plan"] = list(
            d.task_set.filter(archived=False).values_list("title", flat=True)
        )
        context["metrics"] = metrics(owner, d.date, d.date)
    if owner.preferences.get("shareLearning") is True:
        state = study(outline=True)
        context["knowledge"] = [
            {k: part[k] for k in ("title", "mastery", "retention", "count")}
            for part in state["parts"][:40]
        ]
        context["recent_errors"] = [
            i["question"]["prompt"][:300]
            for a in state["attempts"][:8]
            for i in a["items"]
            if i["points"] is not None and i["points"] < 100
        ][:8]
        context["recent_scores"] = [
            a["score"] for a in state["attempts"] if a["finished"]
        ][:8]
        context["due"] = [
            dict(title=p["title"], due=p["due"].isoformat())
            for p in state["parts"]
            if p["due"]
        ][:20]
        context["missed_sessions"] = [
            dict(part=p["title"], sessions=p["signals"]["missed_sessions"])
            for p in state["parts"]
            if p["signals"]["missed_sessions"] > 1
        ][:12]
    if owner.preferences.get("shareSchedule") is True:
        from extras.models import Event
        from extras.service import occurs

        first = now().astimezone(ZoneInfo(owner.zone)).date()
        events = list(
            Event.objects.filter(
                archived=False, date__lte=first + timedelta(days=6)
            ).order_by("clock", "id")
        )
        context["commitments"] = [
            dict(date=str(day), time=str(event.clock), title=event.title)
            for day in (first + timedelta(days=i) for i in range(7))
            for event in events
            if occurs(event, day)
        ][:12]
    if owner.preferences.get("shareMaterials") is True:
        from django.db.models.functions import Substr

        from knowledge.models import Source

        ai.policy("materials")
        context["materials"] = list(
            Source.objects.filter(part__archived=False, part__subject__archived=False)
            .exclude(text="")
            .order_by("-created")
            .annotate(excerpt=Substr("text", 1, 500))
            .values("title", "excerpt")[:3]
        )
    if owner.preferences.get("shareGoals") is True:
        from extras.models import Challenge
        from planning.models import Goal

        context["goals"] = list(
            Goal.objects.filter(archived=False).values("title", "main")[:20]
        )
        context["recent_practice"] = list(
            Challenge.objects.filter(archived=False)
            .order_by("-date")
            .values("category", "minutes", "assistance")[:10]
        )
        context["recommendations"] = list(
            Recommendation.objects.order_by("-created").values("title", "decision")[:8]
        )
    reply = Message.objects.create(
        thread=msg.thread, role="mentor", partial=True, text=""
    )

    def partial(text):
        Message.objects.filter(id=reply.pk).update(text=text)

    data = ai.generate(
        job,
        "Teaching style: "
        + str(owner.preferences.get("tone", "Balanced"))
        + ". You are a rigorous, supportive CS and defensive security mentor. Explain tradeoffs, challenge assumptions, correct misunderstandings and give achievable next steps. Distinguish effort from demonstrated skill. Celebrate specific evidence without flattery or career promises. Ask a focused follow-up only if it changes the advice. Cite supplied titles when drawing on materials. Explain recurring mistakes and the evidence behind career recommendations. Suggest independent exercises and state uncertainties. Never claim changes were made or invent progress.",
        context,
        ai.obj(text=ai.text),
        partial=partial,
    )
    reply.text = data["text"]
    reply.partial = False
    reply.save()


def write(o, d):
    k = d["kind"]
    if k == "memory":
        return save(Memory, d, "text")
    if k == "forget":
        row = locked(Memory, d)
        row.text = ""
        row.save()
        return
    if k == "ask":
        question = d["text"].strip()
        require(0 < len(question) <= 6000, "Enter a message up to 6,000 characters.")
        thread = (
            Thread.objects.get(id=d["thread"])
            if d.get("thread")
            else Thread.objects.create(title=question[:80])
        )
        message = Message.objects.create(thread=thread, text=question, role="owner")
        return {**ai.queue("mentor", message=str(message.pk)), "thread": thread.pk}
    if k == "coach":
        r = Report.objects.get(pk=d["report"])
        return ai.queue("coach", report=str(r.pk))
    require(
        k == "decision" and d["decision"] in ("Accept", "Reject", "Postpone"),
        "Choose a decision.",
    )
    r = locked(Recommendation, d)
    require(not r.task_id, "Already accepted.")
    r.decision = d["decision"]
    if r.decision == "Accept":
        title = d.get("title", r.title).strip()
        require(0 < len(title) <= 180, "Set a title.")
        r.task = Task.objects.create(day=today(o), title=title, optional=True)
    r.save()


def follow_up(day, history):
    """Compare complete reporting windows around completion without inferring causality."""
    windows = []
    for sign in (-1, 1):
        window = [history.get(day + timedelta(days=i * sign)) for i in range(1, 8)]
        if any(r is None or "Logged minutes" not in r for r in window):
            return None
        quizzes = [r["Quiz %"] for r in window if r.get("Quiz %") is not None]
        windows.append(
            {
                "minutes": sum(r["Logged minutes"] for r in window),
                "quiz": round(mean(quizzes)) if quizzes else None,
                "assessed_days": len(quizzes),
            }
        )
    return dict(before=windows[0], after=windows[1])


def snapshot():
    reports = rows(Report.objects.order_by("-end"))
    history = {r["end"]: r["metrics"] for r in reports if r["period"] == "Daily"}
    proposals = rows(Recommendation.objects.order_by("-created"))
    completed = dict(
        Activity.objects.filter(corrected=None, task__isnull=False).values_list(
            "task_id", "day__date"
        )
    )
    for r in proposals:
        r["done"] = r["task_id"] in completed
        if r["done"]:
            r["completed_on"] = completed[r["task_id"]]
            r["change"] = follow_up(r["completed_on"], history)
    return dict(
        reports=reports,
        proposals=proposals,
        threads=rows(Thread.objects.order_by("-created")),
        messages=rows(Message),
        memory=rows(Memory.objects.exclude(text="")),
        jobs=rows(
            Job.objects.filter(kind__in=("coach", "mentor")).order_by("-created")[:20],
            "args",
        ),
        usage=Job.objects.aggregate(tokens=Sum("tokens"), micros=Sum("micros")),
    )
