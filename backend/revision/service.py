import re
from collections import Counter
from datetime import datetime, timedelta
from statistics import mean

from django.db import transaction
from django.db.models import Max, OuterRef, Subquery
from django.utils.timezone import now
from rest_framework.exceptions import ValidationError

from core.domain import require, rows
from core.http import locked
from knowledge import ai
from knowledge.models import Job, Part, Source, Summary
from planning.service import personal_date

from .models import Attempt, Dispute, Grade, Item, Question


def round_record(batch, owner) -> dict:
    """Freeze only grades known at submission, including pending evidence."""
    latest = Grade.objects.filter(item_id=OuterRef("pk")).order_by("-created", "-id")
    marks = list(
        batch.annotate(mark=Subquery(latest.values("points")[:1])).values_list(
            "mark", "question__disputed"
        )
    )
    valid = [score for score, disputed in marks if score is not None and not disputed]
    return dict(
        algorithm="graded-mean-v1",
        score=round(mean(valid)) if valid else None,
        graded=len(valid),
        total=len(marks),
        window=owner.preferences.get("masteryWindow", 5),
        zone=owner.zone,
        boundary=str(owner.boundary)[:5],
    )


def unique(s):
    return " ".join(s.casefold().split())


def signature(text: str) -> tuple[str, ...]:
    # Ignore cosmetic punctuation but preserve operators, numbers and order.
    return tuple(re.findall(r"\w+|[^\w\s?!,;:]", text.casefold().strip().rstrip(".")))


def repeats(key: tuple[str, ...], seen: set[tuple[str, ...]]) -> bool:
    if key in seen:
        return True
    if len(key) < 9:
        return False
    words = set(key)
    return any(
        len(words.intersection(other)) >= 0.9 * len(words.union(other))
        for other in seen
        if abs(len(other) - len(key)) <= 2
    )


def validate(q):
    options = q["options"]
    answers = q["solution"]
    require(
        bool(answers)
        and all(s.strip() for s in [q["prompt"], q["explanation"], *options, *answers])
        and len(set(map(unique, answers))) == len(answers),
        "Give distinct, non-empty answers and readable feedback.",
    )
    if q["kind"] == "matching":
        require(
            2 <= len(options) == len(answers) <= 8
            and len(set(map(unique, options))) == len(options),
            "Give one pair per label.",
        )
    elif q["kind"] in ("single", "multi", "boolean", "scenario"):
        require(
            len(options) >= 2
            and len(set(map(unique, options))) == len(options)
            and set(answers) <= set(options),
            "Invalid options",
        )
        if q["kind"] == "boolean":
            require(len(options) == 2, "Expected two choices.")
        if q["kind"] != "multi":
            require(len(answers) == 1, "Expected one correct answer")
    else:
        require(not options, "Unexpected options")


def generate(job):
    args = job.args
    summary = Summary.objects.get(pk=args["summary"])
    count = args["count"]
    scope = {str(summary.pk): summary}
    for other in Summary.objects.filter(pk__in=args.get("additional", [])):
        scope[str(other.pk)] = other
    combined = len(scope) > 1
    history = Question.objects.filter(
        summary__part_id__in=[s.part_id for s in scope.values()]
    )
    materials = [
        dict(
            version=key,
            review=s.text,
            material=list(
                Source.objects.filter(id__in=s.sources, part=s.part).values_list(
                    "text", flat=True
                )
            ),
        )
        for key, s in scope.items()
    ]
    schema = ai.obj(
        **({"version": {"enum": list(scope)}} if combined else {}),
        prompt=ai.text,
        kind={"enum": args["types"]},
        options={"type": "array", "items": ai.text, "maxItems": 10},
        solution={
            "type": "array",
            "items": ai.text,
            "minItems": 1,
            "uniqueItems": True,
        },
        explanation=ai.text,
    )
    data = ai.generate(
        job,
        "Create fresh questions grounded in these materials. Use exact option strings for answers to single, multi, scenario or boolean. Empty options for blank (acceptable strings) and open (rubric and reference). For matching provide unique left labels in options and the corresponding unique right labels in solution in exactly the same order. Use two options for boolean. Check clarity, relevance and ambiguity. Avoid paraphrases. If insufficient evidence return an empty list."
        + (
            " Include every supplied version at least once. Identify the exact version for each question."
            if combined
            else ""
        ),
        dict(
            materials=materials,
            previous=list(
                history.order_by("-created").values_list("prompt", flat=True)[:40]
            ),
            difficulty=args["difficulty"],
            focus=args.get("focus", ""),
            count=count,
        ),
        ai.obj(questions={"type": "array", "items": schema, "maxItems": count}),
    )
    if combined and {q["version"] for q in data["questions"]} != set(scope):
        raise ai.Unavailable(
            "The generated quiz missed a selected part. No partial questions were added."
        )
    if len(data["questions"]) != count:
        raise ai.Unavailable("Insufficient material for this many fresh questions.")
    with transaction.atomic():
        attempt = Attempt.objects.select_for_update().get(pk=args["attempt"])
        seen = set(map(signature, history.values_list("prompt", flat=True)))
        batch = (attempt.item_set.aggregate(Max("batch"))["batch__max"] or 0) + 1
        for q in data["questions"]:
            q = q.copy()
            target = scope[q.pop("version")] if combined else summary
            validate(q)
            key = signature(q["prompt"])
            if not key or repeats(key, seen):
                raise ai.Unavailable("Question repeated. Try a smaller batch.")
            seen.add(key)
            question = Question.objects.create(
                summary=target, difficulty=args["difficulty"], **q
            )
            Item.objects.create(attempt=attempt, question=question, batch=batch)
        if attempt.finished and not attempt.rounds:
            # An attempt from before round tracking still has a completion timestamp.
            attempt.rounds.append(
                dict(
                    number=batch - 1,
                    finished=attempt.finished.isoformat(),
                    date=attempt.study_date.isoformat() if attempt.study_date else None,
                    seconds=0,
                    minutes=0,
                )
            )
        attempt.minutes = args.get("minutes", 0)
        attempt.finished = None
        if attempt.feedback and attempt.rounds:
            attempt.rounds[-1]["feedback"] = attempt.feedback
        attempt.feedback = ""
        attempt.version += 1
        attempt.save()


EXPLANATION = {
    "concept": "Core concept",
    "correct": "Why the answer works",
    "alternatives": "Alternatives and why they fail",
    "example": "Worked example",
    "misconceptions": "Common pitfalls",
    "reference": "Where to look in the review",
    "related": "What to review next",
}


def detail(job):
    question = Question.objects.get(id=job.args["question"])
    if question.detail:
        return
    data = ai.generate(
        job,
        "Explain the underlying concept, correct answer and distractors. Give examples, common misunderstandings, related topics, optional text diagrams and references to the supplied summary.",
        dict(
            question=question.prompt,
            answers=question.solution,
            options=question.options,
            source=question.summary.text,
        ),
        ai.obj(
            **dict.fromkeys(EXPLANATION, {**ai.text, "pattern": r"\S"}),
            diagram={"type": "string", "maxLength": 1200},
        ),
    )
    blocks = [f"### {title}\n\n{data[field]}" for field, title in EXPLANATION.items()]
    if data["diagram"].strip():
        blocks.append(
            "### Diagram\n\n\u0060\u0060\u0060text\n"
            + data["diagram"]
            + "\n\u0060\u0060\u0060"
        )
    question.detail = "\n\n".join(blocks)
    question.save(update_fields=["detail"])


def evaluate(job):
    item = Item.objects.get(pk=job.args["item"])
    if item.grade_set.exists():
        return
    result = ai.generate(
        job,
        "Assess only against rubric. Give partial credit and explain.",
        dict(
            question=item.question.prompt,
            rubric=item.question.solution,
            response=item.response,
        ),
        ai.obj(
            points={"type": "integer", "minimum": 0, "maximum": 100}, reason=ai.text
        ),
    )
    with transaction.atomic():
        item = Item.objects.select_for_update().get(pk=item.pk)
        if not item.grade_set.exists():
            Grade.objects.create(item=item, origin="AI rubric", **result)


def analyze(job):
    a = Attempt.objects.get(pk=job.args["attempt"])
    if a.feedback or not a.finished or a.version != job.args.get("version", a.version):
        return
    data = ai.generate(
        job,
        "Explain measured performance and recommend topics to revise. Separate demonstrated skills from errors, support every claim with the supplied evidence and explain what to practice next.",
        [
            dict(
                prompt=i.question.prompt,
                response=i.response,
                points=i.grade_set.last().points,
            )
            for i in a.item_set.filter(question__disputed=False).select_related(
                "question"
            )
            if i.grade_set.exists()
        ],
        ai.obj(text=ai.text),
    )
    if not Attempt.objects.filter(
        id=a.id, version=a.version, finished=a.finished, feedback=""
    ).update(feedback=data["text"]):
        raise ai.Unavailable(
            "This session changed during interpretation. Reopen results."
        )


def write(o, d):
    k = d["kind"]
    if k == "author":
        summary = Summary.objects.get(pk=d["summary"])
        options = [
            s.strip() for s in d.get("alternatives", "").splitlines() if s.strip()
        ]
        answer = d["answer"].strip()
        question = dict(
            prompt=d["prompt"].strip(),
            kind="single" if options else "blank",
            options=options,
            solution=[answer],
            explanation=d["explanation"].strip(),
        )
        require(
            all(
                0 < len(s) <= 5000
                for s in [answer, question["prompt"], question["explanation"], *options]
            )
            and len(options) <= 10,
            "Enter a question, answer and explanation. Supply up to ten options.",
        )
        validate(question)
        q = Question.objects.create(summary=summary, difficulty="Owner", **question)
        a = Attempt.objects.create(summary=summary, mode="practice")
        Item.objects.create(question=q, attempt=a)
        return {"id": a.pk}
    if k in ("quiz", "more", "recall", "combined"):
        summary = Summary.objects.get(pk=d["summary"])
        count = int(d["count"])
        additional = []
        if k == "combined":
            selected = d["additional"]
            require(
                isinstance(selected, list) and 1 <= len(selected) <= 4,
                "Select two to five reviewed parts.",
            )
            others = list(
                Summary.objects.filter(
                    pk__in=selected, part__archived=False, part__subject__archived=False
                )
            )
            require(
                len(others) == len(selected)
                and len({s.part_id for s in [summary, *others]}) == 1 + len(others),
                "Choose one version per part.",
            )
            additional = [str(s.id) for s in others]
        minutes = int(d.get("minutes") or 0)
        require(0 <= minutes <= 180, "Set a target of up to 180 minutes.")
        if d["difficulty"] == "Adaptive" or k == "recall":
            evidence = next(
                (
                    p
                    for p in snapshot(outline=True)["parts"]
                    if p["id"] == summary.part_id
                ),
                {},
            )
        if d["difficulty"] == "Adaptive":
            baseline = evidence.get("mastery")
            d["difficulty"] = (
                "Medium"
                if baseline is None or 60 <= baseline < 85
                else "Hard"
                if baseline >= 85
                else "Easy"
            )
        require(
            1 <= count <= 20 and d["difficulty"] in ("Easy", "Medium", "Hard"),
            "Choose 1–20 questions and a difficulty.",
        )
        types = ["single", "multi", "boolean", "blank", "scenario", "open", "matching"]
        if d["type"] != "mixed":
            require(d["type"] in types, "Unsupported type")
            types = [d["type"]]
        else:
            types.remove("open")
        if k == "more":
            a = locked(Attempt, d)
            require(
                a.summary == summary and a.finished and a.mode != "practice",
                "Finish this round first.",
            )
            additional = sorted(
                {
                    str(x)
                    for x in a.item_set.values_list("question__summary_id", flat=True)
                }
                - {str(summary.id)}
            )
            require(
                not Job.objects.filter(
                    kind="quiz",
                    args__attempt=str(a.pk),
                    state__in=["queued", "running"],
                ).exists(),
                "A new round is already pending.",
            )
            a.save()
        else:
            if k == "recall":
                eligible = evidence.get("recall_after")
                require(
                    eligible and eligible <= now(),
                    "Wait at least 24 hours after a graded assessment of this part.",
                )
            a = Attempt.objects.create(
                summary=summary, mode=k if k in ("recall", "combined") else "review"
            )
        require(
            count >= len(additional) + 1,
            "Request at least one question per selected part.",
        )
        return ai.queue(
            "quiz",
            additional=additional,
            attempt=str(a.id),
            summary=str(summary.id),
            count=count,
            difficulty=d["difficulty"],
            types=types,
            minutes=minutes,
            focus=str(d.get("focus", ""))[:350],
        )
    if k == "practice":
        qs = Question.objects.filter(pk__in=d["questions"], disputed=False).distinct()
        require(
            0 < qs.count() == len(set(d["questions"])) <= 100,
            "Choose valid, undisputed questions for practice.",
        )
        a = Attempt.objects.create(summary=qs.first().summary, mode="practice")
        for q in qs:
            Item.objects.create(question=q, attempt=a)
        return {"id": a.id}
    if k == "bookmark":
        q = locked(Question, d)
        q.saved = bool(d["saved"])
        if len(d.get("collection", "")) > 120:
            raise ValidationError("Use at most 120 characters for the collection.")
        if q.saved and not q.bookmarked:
            q.bookmarked = now()
        q.note = d.get("note", q.note)
        q.collection = d.get("collection", q.collection)
        q.save()
        return
    if k == "analysis":
        a = Attempt.objects.get(pk=d["attempt"], finished__isnull=False)
        require(not a.feedback, "This assessment already has feedback.")
        require(
            a.item_set.filter(grade__isnull=False, question__disputed=False).exists(),
            "Wait for a grade before requesting analysis.",
        )
        return ai.queue("analysis", attempt=str(a.pk), version=a.version)
    item = locked(Item, d)
    q = item.question
    if k == "answer":
        require(item.answered is None, "Already answered.")
        response = d["response"]
        require(
            isinstance(response, list)
            and 1 <= len(response) <= 10
            and all(
                isinstance(x, str) and 0 < len(x.strip()) <= 5000 for x in response
            ),
            "Enter an answer.",
        )
        if q.kind == "matching":
            require(
                len(response) == len(q.options) and set(response) == set(q.solution),
                "Match each label exactly once.",
            )
        elif q.options:
            require(set(response) <= set(q.options), "Select valid options.")
        if q.kind not in ("multi", "matching"):
            require(len(response) == 1, "Select one answer.")
        require(len(set(response)) == len(response), "Select each answer once.")
        item.assistance = d.get("assistance") or None
        require(
            item.assistance in (None, "Independent", "Hints", "Guided"),
            "Select a valid assistance level.",
        )
        item.answered = now()
        item.response = response
        item.save()
        if q.kind == "open":
            try:
                ai.queue("grade", item=str(item.pk))
            except ValidationError:
                # Keep the answer when grading is unavailable. The owner can retry.
                pass
        else:
            score = (
                100 * int(unique(response[0]) in map(unique, q.solution))
                if q.kind == "blank"
                else 100 * int(set(response) == set(q.solution))
            )
            if q.kind == "matching":
                score = round(
                    100
                    * sum(a == b for a, b in zip(response, q.solution, strict=True))
                    / len(q.solution)
                )
            Grade.objects.create(
                item=item, points=score, reason=q.explanation, origin="Exact v1"
            )
        if not item.attempt.item_set.filter(answered=None).exists():
            a = item.attempt
            a.finished = now()
            a.study_date = personal_date(o, a.finished)
            batch = a.item_set.filter(batch=item.batch)
            started = batch.first().created
            a.rounds.append(
                dict(
                    number=item.batch,
                    finished=a.finished.isoformat(),
                    date=str(a.study_date),
                    submitted=round_record(batch, o),
                    seconds=round((a.finished - started).total_seconds()),
                    minutes=a.minutes,
                )
            )
            a.zone = o.zone
            a.boundary = o.boundary
            a.version += 1
            a.save()
        return
    require(item.answered, "Submit an answer first.")
    if k == "explain" and not q.detail:
        return ai.queue("explanation", question=str(q.id))
    if k == "grade" and not item.grade_set.exists():
        return ai.queue("grade", item=str(item.id))
    if k == "dispute":
        Dispute.objects.create(item=item, reason=d["reason"])
        q.disputed = True
    elif k == "resolve":
        require(
            item.dispute_set.filter(resolved=None).exists(),
            "Resolve the originally disputed item.",
        )
        points = int(d["points"])
        require(0 <= points <= 100, "Grade out of 100")
        Grade.objects.create(
            item=item, points=points, reason=d["reason"], origin="Owner review"
        )
        item.dispute_set.filter(resolved=None).update(resolved=now())
        q.disputed = Dispute.objects.filter(item__question=q, resolved=None).exists()
    else:
        require(False, "Unavailable action.")
    q.version += 1
    q.save()
    item.save()


def snapshot(*, outline=False):
    from core.models import Owner

    prefs = Owner.objects.values_list("preferences", flat=True).first() or {}
    window = prefs.get("masteryWindow", 5)
    intervals = [int(x) for x in prefs.get("intervals", "1,3,7,14,30").split(",")]
    items = rows(Item)
    questions = {q["id"]: q for q in rows(Question)}
    attempts = rows(Attempt.objects.order_by("-created"))
    grades = {}
    for g in rows(Grade):
        grades.setdefault(g["item_id"], []).append(g)
    summaries = rows(
        Summary.objects.order_by("-created"),
        *("text", "diagram", "sources") if outline else (),
    )
    parts = {s["id"]: s["part_id"] for s in summaries}
    evidence = {}
    by_attempt = {}
    for i in items:
        q = questions[i["question_id"]].copy()
        if q["kind"] == "matching":
            q["choices"] = sorted(q["solution"], key=str.casefold)
        if not i["answered"]:
            for key in ["solution", "explanation", "detail", "note", "collection"]:
                q.pop(key)
        i["question"] = q
        i["grades"] = grades.get(i["id"], [])
        i["points"] = (
            i["grades"][-1]["points"] if i["grades"] and not q["disputed"] else None
        )
        by_attempt.setdefault(i["attempt_id"], []).append(i)
    for a in attempts:
        a["part_id"] = parts[a["summary_id"]]
        batch = a["items"] = by_attempt.get(a["id"], [])
        # While an extension is in progress, keep the previously completed
        # evidence in reports. Unfinished items do not change the recorded score.
        a["last_finished"] = a["finished"]
        last_batch = None
        if not a["finished"] and a["rounds"]:
            last_batch = a["rounds"][-1]["number"]
            a["last_finished"] = datetime.fromisoformat(a["rounds"][-1]["finished"])
        scores = [
            i["points"]
            for i in batch
            if i["points"] is not None
            and (last_batch is None or i["batch"] <= last_batch)
        ]
        a["score"] = round(mean(scores)) if scores else None
        if a["rounds"]:
            marks_by_round = {}
            for item in batch:
                if item["points"] is not None:
                    marks_by_round.setdefault(item["batch"], []).append(item["points"])
            for record in a["rounds"]:
                marks = marks_by_round.get(record["number"], [])
                record["current"] = round(mean(marks)) if marks else None
        if a["last_finished"] and a["mode"] != "practice" and scores:
            if a["mode"] == "combined":
                groups = {}
                for item in batch:
                    if last_batch is None or item["batch"] <= last_batch:
                        groups.setdefault(
                            parts[item["question"]["summary_id"]], []
                        ).append(item)
                for part_id, group in groups.items():
                    marks = [
                        row["points"] for row in group if row["points"] is not None
                    ]
                    if marks:
                        evidence.setdefault(part_id, []).append(
                            {
                                **a,
                                "part_id": part_id,
                                "items": group,
                                "score": round(mean(marks)),
                            }
                        )
            else:
                evidence.setdefault(parts[a["summary_id"]], []).append(a)
    topics = rows(Part.objects.filter(archived=False, subject__archived=False))
    from knowledge.models import Subject

    subjects = dict(Subject.objects.values_list("pk", "title"))
    for topic in topics:
        topic["subject"] = subjects[topic["subject_id"]]
    for p in topics:
        samples = sorted(
            evidence.get(p["id"], []), key=lambda a: a["last_finished"], reverse=True
        )
        history = []
        for index, sample in enumerate(samples):
            sample["mastery"] = round(
                mean(a["score"] for a in samples[index : index + window])
            )
            prior = samples[index + 1 : index + window + 1]
            sample["prior_mastery"] = (
                round(mean(a["score"] for a in prior)) if prior else None
            )
            history.append(
                dict(
                    id=sample["id"],
                    date=sample["study_date"] or sample["last_finished"].date(),
                    score=sample["score"],
                    mastery=sample["mastery"],
                    mode=sample["mode"],
                    difficulty=sample["items"][0]["question"]["difficulty"],
                    seconds=sum(r.get("seconds", 0) for r in sample["rounds"]),
                    misses=sum(
                        i["points"] is not None and i["points"] < 100
                        for i in sample["items"]
                        if sample["finished"]
                        or i["batch"] <= sample["rounds"][-1]["number"]
                    ),
                )
            )
        p["history"] = history
        marks = [
            item
            for sample in samples
            for item in sample["items"]
            if item["points"] is not None
            and (sample["finished"] or item["batch"] <= sample["rounds"][-1]["number"])
        ]
        # Show context separately. Assistance and difficulty are never unearned credit.
        levels = Counter(i["question"]["difficulty"] for i in marks)
        support = Counter(i["assistance"] or "Unknown" for i in marks)
        p["signals"] = dict(
            window=window,
            levels=levels,
            assistance=support,
            missed_sessions=sum(h["misses"] > 0 for h in history),
            consistent=sum(h["score"] >= 80 for h in history[:window]),
            observed=min(len(samples), window),
            band="Unassessed"
            if not samples
            else "Building"
            if samples[0]["mastery"] < 60
            else "Developing"
            if samples[0]["mastery"] < 80
            else "Proficient"
            if samples[0]["mastery"] < 95
            else "Strong",
        )
        recall = [a["score"] for a in samples if a["mode"] == "recall"]
        mastery = round(mean(a["score"] for a in samples[:window])) if samples else None
        due = (
            samples[0]["last_finished"]
            + timedelta(
                days=(
                    intervals[min(len(intervals) - 1, len(samples) - 1)]
                    if samples[0]["score"] >= 80 and (not recall or recall[0] >= 80)
                    else 1
                )
            )
            if samples
            else None
        )
        p.update(
            mastery=mastery,
            retention=round(mean(recall)) if recall else None,
            due=due,
            recall_after=samples[0]["last_finished"] + timedelta(days=1)
            if samples
            else None,
            count=len(samples),
        )
    return dict(
        parts=topics,
        summaries=summaries,
        attempts=[a for a in attempts if a["items"]],
        jobs=rows(Job.objects.order_by("-created")[:10], "args"),
    )
