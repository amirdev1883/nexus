from datetime import UTC, datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.db import transaction
from django.db.models import F, Q
from django.utils.timezone import now

from core.domain import require, rows, save
from core.http import Conflict, locked
from knowledge.models import Subject

from .models import Activity, Day, Goal, Routine, Step, Task


def personal_date(owner, instant=None):
    t = instant or now()
    z = ZoneInfo(owner.zone)
    date = t.astimezone(z).date()
    boundary = datetime.combine(date, time.fromisoformat(str(owner.boundary)))
    # Advance across a spring gap and use the first fold in autumn.
    while True:
        utc = boundary.replace(tzinfo=z, fold=0).astimezone(UTC)
        if utc.astimezone(z).replace(tzinfo=None) == boundary:
            break
        boundary += timedelta(minutes=1)
    return date - timedelta(days=int(t < utc))


def apply(day, routine):
    require(
        not day.task_set.filter(archived=False).exists(),
        "Archive current tasks first or edit today individually.",
    )
    for item in routine.items:
        Task.objects.create(day=day, **item)
    day.routine = routine
    day.save()


@transaction.atomic
def today(o):
    date = personal_date(o)
    day, new = Day.objects.get_or_create(
        date=date, defaults=dict(zone=o.zone, reset=o.boundary)
    )
    if new:
        r = Routine.objects.filter(
            days__contains=str(date.weekday() + 1), archived=False
        ).first()
        if r:
            apply(day, r)
    return day


def progress(tasks, done):
    items = [t for t in tasks if not t["optional"] and not t["archived"]]
    total = sum(t["weight"] for t in items)
    return percentage(sum(t["weight"] for t in items if t["id"] in done), total)


def percentage(done: int, total: int) -> int | None:
    if not total:
        return None
    if done == total:
        return 100
    return min(99, round(100 * done / total))


def snapshot(
    o, *, view: str = "", offset: int = 0, term: str = "", on: str = ""
) -> dict:
    current = today(o)
    activities = Activity.objects.order_by("-created", "-id")
    plans = Day.objects.order_by("-date")
    task_rows = Task.objects.all()
    has_more = False
    if view in ("home", "planner", "goals"):
        recent = activities.values("pk")[:4]
        activities = activities.filter(
            Q(day=current)
            | Q(step__isnull=False)
            | Q(pk__in=recent)
            | (Q(goal__isnull=False) if view == "goals" else Q())
        )
        plans = plans.filter(
            Q(id=current.id)
            | Q(id__in=Activity.objects.filter(pk__in=recent).values("day_id"))
        )
        task_rows = task_rows.filter(day=current)
    elif view == "history":
        if on:
            plans = plans.filter(date=on)
        if term:
            matching = activities.filter(
                Q(title__icontains=term)
                | Q(subject_title__icontains=term)
                | Q(note__icontains=term)
            )
            plans = plans.filter(
                Q(pk__in=matching.values("day_id"))
                | Q(pk__in=Task.objects.filter(title__icontains=term).values("day_id"))
            )
        window = list(plans.values_list("pk", flat=True)[offset : offset + 31])
        has_more = len(window) > 30
        plans = Day.objects.filter(id__in=set(window[:30]) | {current.id}).order_by(
            "-date"
        )
        task_rows = task_rows.filter(day_id__in=window[:30])
        activities = activities.filter(day_id__in=window[:30])
    acts = rows(activities)
    done = {a["task_id"] or a["step_id"]: a for a in acts if not a["corrected"]}
    tasks = rows(task_rows)
    days = rows(plans)
    by_day = {}
    for task in tasks:
        by_day.setdefault(task["day_id"], []).append(task)
    for day in days:
        day["progress"] = progress(by_day.get(day["id"], []), done)
    steps = rows(Step.objects.order_by("position", "created"))
    for t in tasks + steps:
        t["completion"] = done.get(t["id"], {}).get("id")
        if t.get("prerequisite_id"):
            t["blocked"] = t["prerequisite_id"] not in done
    goals = rows(Goal)
    parents = {s["parent_id"] for s in steps if not s["archived"]}
    for g in goals:
        leaves = [
            s
            for s in steps
            if s["goal_id"] == g["id"] and s["id"] not in parents and not s["archived"]
        ]
        g["progress"] = (
            g["manual"]
            if g["manual"] is not None
            else percentage(sum(bool(s["completion"]) for s in leaves), len(leaves))
            if leaves
            else None
        )
    return dict(
        today=current.id,
        has_more=has_more,
        page_days=window[:30] if view == "history" else [],
        days=days,
        tasks=tasks,
        steps=steps,
        activities=acts,
        goals=goals,
        routines=rows(Routine),
        subjects=list(Subject.objects.filter(archived=False).values("id", "title")),
    )


def write(o, d):
    kind = d["kind"]
    day = today(o)
    if d.get("today"):
        require(str(day.id) == d["today"], "A new day started. Refresh first.")
    common = "title note archived"
    if kind == "task":
        if d.get("id"):
            require(
                Task.objects.filter(pk=d["id"], day=day).exists(),
                "Historical tasks are read only.",
            )
        return save(
            Task,
            d,
            common + " optional weight minutes priority category deadline reminder",
            day=day,
        )
    if kind == "routine":
        if "lines" in d:
            items = []
            for raw in d["lines"].splitlines():
                if not raw.strip():
                    continue
                title, _, minutes = raw.partition("|")
                item = dict(
                    title=title.lstrip("?").strip(),
                    minutes=int(minutes or 0),
                    optional=title.startswith("?"),
                )
                require(
                    0 < len(item["title"]) <= 180 and 0 <= item["minutes"] <= 1440,
                    "Check routine lines.",
                )
                items.append(item)
            d["items"] = items
        else:
            d.pop("items", None)
        previous = Routine.objects.get(pk=d["id"]) if d.get("id") else None
        days = d.get("days", previous.days if previous else "")
        if days and not d.get("archived", previous.archived if previous else False):
            require(
                all(c in "1234567" for c in days) and len(set(days)) == len(days),
                "Use each weekday from 1 through 7 once.",
            )
            for r in Routine.objects.filter(archived=False).exclude(pk=d.get("id")):
                require(not set(days) & set(r.days), "A weekday already has a routine.")
        return save(Routine, d, common + " days items")
    if kind == "apply":
        routine = Routine.objects.get(id=d["routine"], archived=False)
        if routine.version != d.get("targetVersion", routine.version):
            raise Conflict()
        return apply(day, routine)
    if kind == "rest":
        row = locked(Day, d)
        require(row == day, "Choose today.")
        row.rest = not row.rest
        row.save()
        return
    if kind == "goal":
        if d.get("archived"):
            d["main"] = False
        elif (
            d.get("main")
            or not d.get("id")
            and not Goal.objects.filter(main=True).exists()
        ):
            Goal.objects.exclude(pk=d.get("id")).filter(main=True).update(
                main=False, version=F("version") + 1
            )
            d["main"] = True
        return save(Goal, d, common + " main target manual")
    if kind == "roadmap":
        goal = locked(Goal, d)
        require(not goal.archived, "Restore the goal first.")
        titles = [line.strip() for line in d["lines"].splitlines() if line.strip()]
        require(
            0 < len(titles) <= 200 and all(len(x) <= 180 for x in titles),
            "Choose 1–200 titles up to 180 characters.",
        )
        offset = max(goal.step_set.values_list("position", flat=True), default=0)
        Step.objects.bulk_create(
            [
                Step(goal=goal, title=name, position=offset + i)
                for i, name in enumerate(titles, 1)
            ]
        )
        goal.save()
        return
    if kind == "step":
        if d.get("goal") and not d.get("id"):
            require(
                Goal.objects.filter(id=d["goal"], archived=False).exists(),
                "Select an active goal.",
            )
        if d.get("archived"):
            require(
                not Step.objects.filter(parent_id=d["id"], archived=False).exists(),
                "Archive children first.",
            )
            require(
                not Step.objects.filter(
                    prerequisite_id=d["id"], archived=False
                ).exists(),
                "Change dependent prerequisites first.",
            )
        return save(
            Step,
            d,
            common
            + " position minutes url target prerequisite parent"
            + (" goal" if not d.get("id") else ""),
        )
    if kind == "correct":
        a = locked(Activity, d)
        require(not a.corrected, "Already corrected.")
        a.corrected = now()
        a.save()
        return
    require(kind == "report" and not d.get("id"), "Unknown operation.")
    task = (
        Task.objects.get(pk=d["task"], day=day, archived=False)
        if d.get("task")
        else None
    )
    step = (
        Step.objects.get(pk=d["step"], archived=False, goal__archived=False)
        if d.get("step")
        else None
    )
    require(not (task and step), "Choose either a task or a roadmap step.")
    if step and step.prerequisite_id:
        require(
            Activity.objects.filter(step=step.prerequisite, corrected=None).exists(),
            "Prerequisite incomplete.",
        )
    obj = task or step
    goal = (
        None if task else step.goal if step else Goal.objects.filter(main=True).first()
    )
    if obj:
        if d.get("targetVersion", obj.version) != obj.version:
            raise Conflict()
        d["title"] = obj.title
    subject = (
        Subject.objects.get(pk=d["subject"], archived=False)
        if d.get("subject")
        else None
    )
    return save(
        Activity,
        d,
        "title minutes note",
        day=day,
        goal=goal,
        task=task,
        step=step,
        subject=subject,
        subject_title=subject.title if subject else "",
    )
