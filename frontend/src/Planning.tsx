import { Experience, Visual, beep } from "./Experience";
import { Discuss } from "./Discuss";
import { useContext, useEffect } from "react";
import {
  DashboardData,
  Briefing,
  Mastery,
  Focus,
  Suggestions,
} from "./Insights";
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
  useRecordFocus,
  selectedRecord,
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
  has_more: boolean;
  page_days: string[];
  today: string;
  days: Row[];
  activities: Row[];
  tasks: Row[];
  routines: Row[];
  steps: Row[];
  goals: Row[];
  subjects: Row[];
}
export const widgets = [
  "Plan",
  "Goal",
  "History",
  "Timer",
  "Week",
  "Up next",
  "Side goals",
  "Mentor",
  "News",
];
function Clock({ zone }: { zone: string }) {
  const [now, tick] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => tick(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return (
    <time>
      {now.toLocaleTimeString([], {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
      })}
    </time>
  );
}
const target: Field = ["target", "Target date", "date"];
export function Planning({ page, name }: { page: string; name: string }) {
  const [query, find] = useState("");
  const [on, chooseDate] = useState(
    () => new URLSearchParams(location.hash.split("?")[1]).get("date") ?? "",
  );
  const [offset, browse] = useState(0);
  const [term, setTerm] = useState("");
  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(query.trim());
      browse(0);
    }, 260);
    return () => clearTimeout(t);
  }, [query]);
  const view =
    page === "Dashboard"
      ? "home"
      : page === "Daily Planner"
        ? "planner"
        : page === "History"
          ? "history&offset=" +
            offset +
            "&on=" +
            encodeURIComponent(on) +
            "&term=" +
            encodeURIComponent(term)
          : "goals";
  const { data, submit, message } = useData<Plan>(
    "planning/dashboard?view=" + view,
  );
  const prefs = useContext(Experience);
  useRecordFocus(!!data);
  if (!data)
    return (
      <>
        {message}
        <div className="panel" role="status">
          Preparing your workspace…
        </div>
      </>
    );
  const { today, days, activities, tasks, routines, steps, goals } = data;
  const day = days.find((d) => d.id === today)!,
    current = goals.find((g) => g.main),
    active = tasks
      .filter((t) => !t.archived && t.day_id === today)
      .sort(
        (a, b) =>
          Number(!!a.completion) - Number(!!b.completion) ||
          ["High", "Normal", "Low"].indexOf(a.priority) -
            ["High", "Normal", "Low"].indexOf(b.priority),
      );
  const done = active.filter((t) => t.completion).length;
  const required = active.filter((t) => !t.optional);
  const roadmap = steps.filter((s) => !s.archived);
  const studySubject: Field = [
    "subject",
    "Study subject",
    "text",
    data.subjects,
  ];
  function send(kind: string, d: object = {}, item?: Row) {
    const step = "step" in d ? steps.find((s) => s.id === d.step) : undefined;
    return submit({
      kind,
      today,
      ...(item ? refOf(item) : {}),
      ...(step ? { targetVersion: step.version } : {}),
      ...d,
    }).then((ok) => {
      if (ok) window.dispatchEvent(new Event("nexus-plan-changed"));
      if (ok && kind === "report" && prefs.sound) beep();
      return ok;
    });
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
    ["reminder", "Remind before deadline (minutes)", "number"],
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
      <div className="line" id={"record-" + t.id} key={t.id}>
        <button
          className={"tick " + (a ? "done" : "")}
          disabled={!!t.blocked && !a}
          aria-label={(a ? "Undo " : "Complete ") + t.title}
          onClick={() =>
            a
              ? send("correct", {}, a)
              : send("report", { [kind]: t.id, targetVersion: t.version })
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
              t.blocked
                ? "Prerequisite pending"
                : kind === "step" && !a
                  ? roadmap.find(
                      (s) =>
                        s.goal_id === t.goal_id && !s.completion && !s.blocked,
                    )?.id === t.id
                    ? "Next milestone"
                    : "Upcoming"
                  : "",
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
        {!!(a ? a.minutes : t.minutes) && (
          <span className="chip">
            <Clock3 /> {a ? a.minutes : t.minutes}m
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
              {!a &&
                edit(
                  "report",
                  [minutes, studySubject, note],
                  undefined,
                  {
                    [kind]: t.id,
                    minutes: t.minutes,
                    targetVersion: t.version,
                  },
                  "Log time and complete",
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
    [
      ["title", "Activity or lesson", "text!"],
      minutes,
      studySubject,
      note,
      [
        "step",
        "Complete roadmap step",
        "text",
        roadmap.filter(
          (s) => !s.completion && !s.blocked && s.goal_id === current?.id,
        ),
      ],
    ],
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
    <section className="panel stack goalCard">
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
          <progress
            aria-label="Main goal completion"
            value={current.progress ?? 0}
            max={100}
          />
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
          : "Review|30\nMain goal|45\nPlan tomorrow|10\n?Explore|20",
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
      .filter((a) =>
        (a.title + " " + a.subject_title + " " + a.note)
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
      .slice(0, limit)
      .map((a) => (
        <div className="line" id={"record-" + a.id} key={a.id}>
          <div>
            <b>{a.title}</b>
            <p>
              {days.find((d) => d.id === a.day_id)?.date} · {a.minutes}m{" "}
              {a.subject_title && a.subject_title + " · "}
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
  const cards: Record<string, React.ReactNode> = {
    Plan: list,
    Goal: main,
    History: (
      <section className="panel">
        <h2>Recent activity</h2>
        {history(4)}
        {!activities.length && (
          <p className="empty">Completed activities appear here.</p>
        )}
        <a href="#History">All activity →</a>
      </section>
    ),
    Timer: <Focus />,
    "Up next": <Suggestions />,
    Week: <Suggestions week />,
    "Side goals": (
      <section className="panel stack">
        <h2>Side goals</h2>
        {goals
          .filter((g) => !g.main && !g.archived)
          .slice(0, 4)
          .map((g) => (
            <a href="#Side%20Goals" key={g.id}>
              {g.title} · {g.progress ?? "—"}%
            </a>
          ))}
        <a href="#Side%20Goals">Manage goals →</a>
      </section>
    ),
    Mentor: (
      <section className="panel stack">
        <h2>AI mentor</h2>
        <Discuss excerpt={current?.title ?? ""} />
      </section>
    ),
    News: <Suggestions news />,
  };
  const layout = widgets
    .map((name, i) => ({
      name,
      rank: prefs.layout?.[name]?.rank ?? i + 1,
      size:
        prefs.layout?.[name]?.size ??
        ((name === "Timer" && prefs.hideTimer) ||
        (name === "Up next" && prefs.hideSuggestions)
          ? "Hidden"
          : "Standard"),
    }))
    .filter((w) => w.size !== "Hidden")
    .sort((a, b) => a.rank - b.rank);
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>
            {clock.toUpperCase()} · <Clock zone={day.zone} />
          </small>
          <h1>{page === "Dashboard" ? "Welcome back, " + name : page}</h1>
        </div>
        {report}
      </header>
      {page === "Dashboard" ? (
        <DashboardData>
          <div className="metrics">
            <a className="ringLink" href="#Daily%20Planner">
              <Ring
                label="Daily progress"
                color="var(--aqua)"
                value={day.progress}
                detail={
                  day.rest
                    ? "Rest day"
                    : day.progress == null
                      ? "No required activities"
                      : `${required.filter((t) => t.completion).length} of ${required.length} required · weighted`
                }
              />
            </a>
            <a className="ringLink" href="#Main%20Goal">
              <Ring
                label="Main goal"
                color="#9984ff"
                value={current?.progress ?? null}
                detail={current?.title ?? "No active goal"}
              />
            </a>
            <Mastery />
          </div>
          <Briefing
            day={day.date}
            remaining={active.length - done}
            estimate={active.reduce(
              (sum, t) => sum + (t.completion ? 0 : t.minutes),
              0,
            )}
          />
          <div className="split dashboard">
            {layout.map((w) => (
              <div
                key={w.name}
                data-widget={w.name}
                style={{
                  gridColumn: w.size === "Full row" ? "1 / -1" : undefined,
                }}
              >
                {cards[w.name]}
              </div>
            ))}
          </div>
        </DashboardData>
      ) : page === "Daily Planner" ? (
        <>
          {list}
          {[...tasks, ...routines].some((r) => r.archived) && (
            <details className="panel">
              <summary>Archived tasks and routines</summary>
              {tasks
                .filter((t) => t.archived)
                .map((t) => (
                  <div className="line" key={t.id}>
                    {t.title}
                    {archive("task", t)}
                  </div>
                ))}
              {routines
                .filter((t) => t.archived)
                .map((t) => (
                  <div className="line" key={t.id}>
                    {t.title}
                    {routine(t)}
                    {archive("routine", t)}
                  </div>
                ))}
            </details>
          )}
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
                    onClick={() =>
                      send("apply", { routine: r.id, targetVersion: r.version })
                    }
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
            aria-label="Filter activity or tasks"
            placeholder="Filter activity"
            value={query}
            onChange={(e) => find(e.target.value)}
          />
          <div className="row">
            <button
              disabled={!offset}
              onClick={() => browse(Math.max(0, offset - 30))}
            >
              Newer days
            </button>
            <small>Page {offset / 30 + 1} · Up to 30 recorded days</small>
            <button
              disabled={!data.has_more}
              onClick={() => browse(offset + 30)}
            >
              Older days
            </button>
          </div>
          <label>
            Recorded day
            <input
              type="date"
              value={on}
              onChange={(e) => {
                chooseDate(e.target.value);
                browse(0);
              }}
            />
          </label>
          {on && (
            <button onClick={() => chooseDate("")}>All recorded dates</button>
          )}
          {!data.page_days.length && <p>No matching records.</p>}
          {history(activities.length)}
          {days
            .filter((d) => data.page_days.includes(d.id))
            .map((d) => (
              <details
                key={d.id}
                open={
                  tasks.some(
                    (t) => t.day_id === d.id && t.id === selectedRecord(),
                  ) || undefined
                }
              >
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
                    <p id={"record-" + t.id} key={t.id}>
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
            <p>
              {current
                ? "New goals appear under Side Goals. Promote one to change your main goal."
                : "The first goal becomes your main goal."}
            </p>
          </div>
          {goals
            .filter((g) => (page === "Main Goal" ? g.main : !g.main))
            .map((g) => (
              <section id={"record-" + g.id} key={g.id} className="panel stack">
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
                    <progress
                      aria-label={g.title + " progress"}
                      value={g.progress ?? 0}
                      max={100}
                    />
                    {roadmap.some((s) => s.goal_id === g.id) && (
                      <Visual
                        steps={roadmap.filter((s) => s.goal_id === g.id)}
                      />
                    )}
                    <div>{tree(g)}</div>
                    {steps.some((s) => s.goal_id === g.id && s.archived) && (
                      <details>
                        <summary>Archived steps</summary>
                        {steps
                          .filter((s) => s.goal_id === g.id && s.archived)
                          .map((s) => (
                            <div className="line" key={s.id}>
                              {s.title}
                              {archive("step", s)}
                            </div>
                          ))}
                      </details>
                    )}
                    <details>
                      <summary>Timeline and logged time</summary>
                      <p>
                        {activities
                          .filter((a) => a.goal_id === g.id && !a.corrected)
                          .reduce((n, a) => n + a.minutes, 0)}{" "}
                        minutes recorded
                      </p>
                      {roadmap
                        .filter((s) => s.goal_id === g.id)
                        .sort((a, b) =>
                          (a.target ?? "9999").localeCompare(
                            b.target ?? "9999",
                          ),
                        )
                        .map((s) => (
                          <p key={s.id}>
                            {s.target ?? "Unscheduled"} · {s.title} ·{" "}
                            {s.completion
                              ? "Done"
                              : s.blocked
                                ? "Blocked"
                                : "Open"}
                          </p>
                        ))}
                    </details>
                    <div className="row">
                      {stepForm(g)}
                      <Form
                        button="Import steps"
                        fields={[
                          ["lines", "One step title per line", "textarea!"],
                        ]}
                        submit={(v) => send("roadmap", v, g)}
                      >
                        <p>
                          Append up to 200 steps. Existing progress stays in
                          place.
                        </p>
                      </Form>
                    </div>
                  </>
                )}
              </section>
            ))}
        </>
      )}
    </div>
  );
}
