"""Project completed assessment items onto their recorded personal days."""

from datetime import date, datetime
from statistics import mean

from planning.service import personal_date


def daily_evidence(owner, state: dict) -> list[dict]:
    """One entry per attempt and day. Exclude unfinished rounds and practice."""
    parts = {s["id"]: s["part_id"] for s in state["summaries"]}
    entries = []
    for attempt in state["attempts"]:
        if attempt["mode"] == "practice" or attempt["last_finished"] is None:
            continue
        rounds = {}
        for batch in attempt["rounds"]:
            instant = datetime.fromisoformat(batch["finished"])
            day = (
                date.fromisoformat(batch["date"])
                if batch.get("date")
                else personal_date(owner, instant)
            )
            rounds[batch["number"]] = day, instant
        groups = {}
        for item in attempt["items"]:
            if item["points"] is None:
                continue
            if rounds:
                if item["batch"] not in rounds:
                    continue
                day, instant = rounds[item["batch"]]
            else:
                instant = attempt["last_finished"]
                day = attempt["study_date"] or personal_date(owner, instant)
            group = groups.setdefault(
                day,
                dict(
                    date=day,
                    id=attempt["id"],
                    mode=attempt["mode"],
                    finished=instant,
                    marks={},
                    misses=0,
                ),
            )
            group["finished"] = min(instant, group["finished"])
            part = parts[item["question"]["summary_id"]]
            group["marks"].setdefault(part, []).append(item["points"])
            group["misses"] += int(item["points"] < 100)
        for group in groups.values():
            group["score"] = round(
                mean(n for marks in group["marks"].values() for n in marks)
            )
            entries.append(group)
    return sorted(entries, key=lambda e: (e["finished"], e["id"]))
