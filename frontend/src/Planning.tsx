import { Experience, Visual, beep } from "./Experience";
import { useContext } from "react";
import { Mastery, Focus, Suggestions } from "./Insights";
import { useState } from "react";
import {
  Check,
  ArrowUpRight,
  Undo2,
  Clock3,
  Flag,
  ExternalLink,
} from "lucide-react";
import {
  useData,
  Form,
  Ring,
  type Row,
  type Field,
  refOf,
  title,
  note,
  minutes,
} from "./ui";
export interface Plan {
  today: string;
  days: Row[];
  activities: Row[];
  tasks: Row[];
  routines: Row[];
  steps: Row[];
  goals: Row[];
}
const target: Field = ["target", "Target date", "date"];
export function Planning({ page, name }: { page: string; name: string }) {
  const { data, submit, message } = useData<Plan>("planning/dashboard");
  const [query, find] = useState("");
  const prefs = useContext(Experience);
  if (!data) return <>{message}Preparing your workspace…</>;
  const { today, days, activities, tasks, routines, steps, goals } = data;
  const day = days.find((d) => d.id === today)!,
    current = goals.find((g) => g.main),
    active = tasks
      .filter((t) => !t.archived && t.day_id === today)
      .sort(
        (a, b) =>
          Number(!!a.completion) - Number(!!b.completion) ||
          a.priority.localeCompare(b.priority),
      );
  const done = active.filter((t) => t.completion).length;
  const roadmap = steps.filter((s) => !s.archived);
  function send(kind: string, d: object = {}, item?: Row) {
    return submit({ kind, today, ...(item ? refOf(item) : {}), ...d }).then(
      (ok) => {
        if (ok && kind === "report" && prefs.sound) beep();
        return ok;
      },
    );
  }
  function edit(
    kind: string,
    fields: Field[],
    item?: Row,
    values: object = {},
    label?: string,
  ) {
    return (
      <Form
        button={label ?? (item ? "Edit" : "Add " + kind)}
        primary={!item}
        initial={{ ...values, ...item }}
        fields={fields}
        submit={(v) => send(kind, { ...values, ...v }, item)}
      />
    );
  }
  function archive(kind: string, r: Row) {
    return (
      <button onClick={() => send(kind, { archived: !r.archived }, r)}>
        {r.archived ? "Restore" : "Archive"}
      </button>
    );
  }
  const taskFields: Field[] = [
    title,
    minutes,
    ["priority", "Priority", "text!", ["High", "Normal", "Low"]],
    ["category", "Category"],
    ["deadline", "Deadline", "time"],
    ["weight", "Weight", "number!"],
    ["optional", "Optional", "checkbox"],
    note,
  ];
  const goalFields: Field[] = [
    title,
    target,
    ["manual", "Manual progress (%) · blank for automatic", "number"],
    note,
  ];
  function entry(kind: "task" | "step", t: Row) {
    const a = activities.find((a) => a.id === t.completion);
    return (
      <div className="line" key={t.id}>
        <button
          className={"tick " + (a ? "done" : "")}
          disabled={!!t.blocked && !a}
          aria-label={(a ? "Undo " : "Complete ") + t.title}
          onClick={() =>
            a ? send("correct", {}, a) : send("report", { [kind]: t.id })
          }
        >
          {a && <Check />}
        </button>
        <div style={{ flex: 1 }}>
          <h3 className={a ? "muted" : ""}>
            {t.title}{" "}
            {t.url && (
              <a
                aria-label="Open resource"
                href={t.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink />
              </a>
            )}
          </h3>
          <p>
            {[
              t.blocked ? "Prerequisite pending" : "",
              t.optional ? "Optional" : "",
              t.category,
              t.deadline?.slice(0, 5),
              t.priority === "High" ? "High priority" : "",
              t.target,
              t.note,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {!!t.minutes && (
          <span className="chip">
            <Clock3 /> {t.minutes}m
          </span>
        )}
        {page !== "Dashboard" && (
          <details>
            <summary>Options</summary>
            <div className="row">
              {kind === "task"
                ? edit(kind, taskFields, t)
                : stepForm(
                    goals.find((g) => g.id === t.goal_id)!,
                    t,
                  )}
              {!a && archive(kind, t)}
            </div>
          </details>
        )}
      </div>
    );
  }
  const addTask = edit("task", taskFields, undefined, {
    priority: "Normal",
    minutes: 0,
    weight: 1,
  });
  const list = (
    <section className="panel">
      <div className="row">
        <h2>Today's plan</h2>
        <span className="chip">
          {done} / {active.length}
        </span>
        <span className="push" />
        {addTask}
      </div>
      {!active.length && (
        <p className="empty">
          {day.rest
            ? "Rest day"
            : "Add an activity or apply a routine from the daily planner."}
        </p>
      )}
      {active.map((t) => entry("task", t))}
    </section>
  );
  const report = edit(
    "report",
    [["title", "Activity or lesson", "text!"], minutes, note],
    undefined,
    { minutes: 0 },
    "Quick report",
  );
  const clock = new Date(day.date + "T12:00:00").toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const primary = roadmap.filter((s) => s.goal_id === current?.id);
  const main = (
    <section className="panel stack">
      <div className="row">
        <Flag />
        <small>MAIN GOAL</small>
        <a className="push" href="#Main%20Goal" aria-label="View main goal">
          <ArrowUpRight />
        </a>
      </div>
      <h2>{current?.title || "Set your direction"}</h2>
      {current ? (
        <>
          <progress value={current.progress ?? 0} max={100} />
          <p>
            {current.note || current.target || "Track milestones and lessons."}
          </p>
          {primary
            .filter((s) => !s.completion)
            .slice(0, 3)
            .map((s) => entry("step", s))}
        </>
      ) : (
        edit("goal", goalFields)
      )}
    </section>
  );
  function routine(r?: Row) {
    return edit(
      "routine",
      [
        title,
        ["days", "Repeat on weekdays (1 Monday … 7 Sunday)"],
        ["lines", "One task per line · ? optional · |minutes", "textarea!"],
      ],
      r,
      {
        lines: r
          ? r.items
              .map(
                (i: Row) => (i.optional ? "?" : "") + i.title + "|" + i.minutes,
              )
              .join("\n")
          : "Review|30\nPlanning|10\n?Read news|10",
      },
    );
  }
  function stepForm(g: Row, s?: Row) {
    const options = roadmap.filter((r) => r.goal_id === g.id && r.id !== s?.id);
    return edit(
      "step",
      [
        title,
        ["position", "Order", "number!"],
        ["parent", "Parent", "text", options],
        ["prerequisite", "Prerequisite", "text", options],
        ["url", "Resource link", "url"],
        minutes,
        target,
        note,
      ],
      s,
      {
        goal: g.id,
        minutes: 0,
        position: options.length + 1,
        parent: s?.parent_id,
        prerequisite: s?.prerequisite_id,
      },
    );
  }
  function tree(g: Row, parent: string | null = null): React.ReactNode {
    return roadmap
      .filter((s) => s.goal_id === g.id && s.parent_id === parent)
      .map((s) => (
        <div key={s.id} className="branch">
          {entry("step", s)}
          {tree(g, s.id)}
        </div>
      ));
  }
  const history = (limit: number) =>
    activities
      .filter((a) => a.title.toLowerCase().includes(query.toLowerCase()))
      .slice(0, limit)
      .map((a) => (
        <div className="line" key={a.id}>
          <div>
            <b>{a.title}</b>
            <p>
              {days.find((d) => d.id === a.day_id)?.date} · {a.minutes}m{" "}
              {a.note}
            </p>
          </div>
          <span className="push" />
          {a.corrected ? (
            "Corrected"
          ) : (
            <button onClick={() => send("correct", {}, a)}>
              <Undo2 /> Undo
            </button>
          )}
        </div>
      ));
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>{clock.toUpperCase()}</small>
          <h1>{page === "Dashboard" ? "Welcome back, " + name : page}</h1>
        </div>
        {report}
      </header>
      {page === "Dashboard" ? (
        <>
          <div className="grid">
            <Ring
              label="Daily progress"
              color="var(--aqua)"
              value={day.progress}
              detail={
                day.rest
                  ? "Rest day"
                  : day.progress == null
                    ? "No required activities"
                    : done +
                      (done === 1
                        ? " activity complete"
                        : " activities complete")
              }
            />
            <Ring
              label="Main goal"
              color="#9984ff"
              value={current?.progress ?? null}
              detail={current?.title ?? "No active goal"}
            />
            <Mastery />
          </div>
          <div className="split">
            <div className="stack">
              {list}
              <section className="panel">
                <h2>Recent activity</h2>
                {history(4)}
                {!activities.length && (
                  <p className="empty">Completed activities appear here.</p>
                )}
              </section>
            </div>
            <div className="stack">
              {main}
              {!prefs.hideTimer && <Focus />}
              {!prefs.hideSuggestions && <Suggestions />}
            </div>
          </div>
        </>
      ) : page === "Daily Planner" ? (
        <>
          {list}
          <section className="panel stack">
            <div className="row">
              <h2>Routine library</h2>
              <span className="push" />
              <button onClick={() => send("rest", {}, day)}>
                {day.rest ? "End rest day" : "Mark rest day"}
              </button>
              {routine()}
            </div>
            {routines
              .filter((r) => !r.archived)
              .map((r) => (
                <div className="line" key={r.id}>
                  <div>
                    <b>{r.title}</b>
                    <p>
                      {r.items.length} activities · {r.days || "Manual"}
                    </p>
                  </div>
                  <button
                    className="push"
                    onClick={() => send("apply", { routine: r.id })}
                  >
                    Apply today
                  </button>
                  {routine(r)}
                  {archive("routine", r)}
                </div>
              ))}
          </section>
        </>
      ) : page === "History" ? (
        <section className="panel">
          <input
            type="search"
            placeholder="Filter activity"
            value={query}
            onChange={(e) => find(e.target.value)}
          />
          {history(activities.length)}
          {days.map((d) => (
            <details key={d.id}>
              <summary>
                {d.date} ·{" "}
                {d.rest
                  ? "Rest"
                  : d.progress == null
                    ? "No required tasks"
                    : d.progress + "%"}
              </summary>
              {tasks
                .filter((t) => t.day_id === d.id)
                .map((t) => (
                  <p key={t.id}>
                    {t.title} ·{" "}
                    {t.completion ? "Done" : t.archived ? "Archived" : "Open"}
                  </p>
                ))}
            </details>
          ))}
        </section>
      ) : (
        <>
          <div className="row">
            {edit("goal", goalFields)}
            <p>The first goal becomes your main goal.</p>
          </div>
          {goals
            .filter((g) => (page === "Main Goal" ? g.main : !g.main))
            .map((g) => (
              <section key={g.id} className="panel stack">
                <div className="row">
                  <h2>{g.title}</h2>
                  <span className="chip">
                    {g.progress == null ? "Unmeasured" : g.progress + "%"}
                  </span>
                  <span className="push" />
                  {!g.main && !g.archived && (
                    <button onClick={() => send("goal", { main: true }, g)}>
                      Promote
                    </button>
                  )}
                  {edit("goal", goalFields, g)}
                  {archive("goal", g)}
                </div>
                <p>
                  {g.note} {g.target}
                </p>
                {!g.archived && (
                  <>
                    <progress value={g.progress ?? 0} max={100} />
                    {roadmap.some((s) => s.goal_id === g.id) && (
                      <Visual
                        steps={roadmap.filter((s) => s.goal_id === g.id)}
                      />
                    )}
                    <div>{tree(g)}</div>
                    {stepForm(g)}
                  </>
                )}
              </section>
            ))}
        </>
      )}
    </div>
  );
}
