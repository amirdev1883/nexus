from datetime import datetime, time, timedelta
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
    attempts = [
        a["score"]
        for a in state["attempts"]
        if a["last_finished"]
        and start
        <= (a["study_date"] or personal_date(owner, a["last_finished"]))
        <= end
        and a["score"] is not None
    ]
    from extras.models import Challenge

    tasks = [t for t in p["tasks"] if t["day_id"] in ids and not t["archived"]]
    return {
        "Required completed": sum(
            bool(t["completion"]) for t in tasks if not t["optional"]
        ),
        "Required open": sum(not t["completion"] for t in tasks if not t["optional"]),
        "Goal activities": sum(bool(a["goal_id"]) for a in activities),
        "External practice": Challenge.objects.filter(
            date__range=(start, end), archived=False
        ).count(),
        "Below 80%": sum(score < 80 for score in attempts),
        "Incorrect or partial answers": sum(
            h["misses"]
            for p in state["parts"]
            for h in p["history"]
            if start <= h["date"] <= end
        ),
        "Reviewed parts": sum(
            any(start <= h["date"] <= end for h in part["history"])
            for part in state["parts"]
        ),
        "Recalled parts": sum(
            any(
                start <= h["date"] <= end and h["mode"] == "recall"
                for h in part["history"]
            )
            for part in state["parts"]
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
    if not owner:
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


def coach(job):
    r = Report.objects.get(id=job.args["report"])
    if r.interpretation:
        return
    result = ai.generate(
        job,
        "Analyze only these measurements. Distinguish absent data from missed work. Discuss demonstrated progress, strengths, gaps, strategy and uncertainty. Suggest realistic revision priorities, duration and next actions without inventing topics or assuming readiness.",
        r.metrics,
        ai.obj(
            text=ai.text,
            tasks={
                "type": "array",
                "items": {"type": "string", "minLength": 1, "maxLength": 180},
                "maxItems": 5,
            },
        ),
    )
    with transaction.atomic():
        if Report.objects.filter(id=r.pk, interpretation="").update(
            interpretation=result["text"]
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
        + ". You are a rigorous, supportive CS and defensive security mentor. Explain tradeoffs, challenge assumptions, correct misunderstandings and give achievable next steps. Distinguish effort from demonstrated skill. Celebrate specific evidence without flattery or career promises. Suggest independent exercises and state uncertainties. Never claim changes were made or invent progress.",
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


def snapshot():
    proposals = rows(Recommendation.objects.order_by("-created"))
    completed = set(
        Activity.objects.filter(corrected=None, task__isnull=False).values_list(
            "task_id", flat=True
        )
    )
    for r in proposals:
        r["done"] = r["task_id"] in completed
    return dict(
        reports=rows(Report.objects.order_by("-end")),
        proposals=proposals,
        threads=rows(Thread.objects.order_by("-created")),
        messages=rows(Message),
        memory=rows(Memory.objects.exclude(text="")),
        jobs=rows(Job.objects.order_by("-created")[:20], "args"),
        usage=Job.objects.aggregate(tokens=Sum("tokens"), micros=Sum("micros")),
    )
