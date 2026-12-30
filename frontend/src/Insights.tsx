import { Experience } from "./Experience";
import {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  Trophy,
  Flame,
  Star,
  Clock3,
  CalendarCheck,
  BookOpenCheck,
  Sparkles,
} from "lucide-react";
import { type Row, useData, Ring } from "./ui";
interface Trends {
  days: Row[];
  latest_score?: number | null;
  part_count?: number;
  best: Row | null;
  mastery: number | null;
  parts: Row[];
  goals: Row[];
  assessed: number;
  streak: number;
  xp: number;
  level: number;
  awards: Row[];
  next: Row | null;
  proposals: string[];
  reminders: string[];
  deadlines: string[];
  headlines: { title: string; category: string }[];
}
const quizzes = (n: number) => n + " " + (n === 1 ? "quiz" : "quizzes");
const Snapshot = createContext<Trends | undefined>(undefined);
export function DashboardData({ children }: { children: ReactNode }) {
  const { data, message, refresh } = useData<Trends>("insights?view=week");
  useEffect(() => {
    const reload = () => void refresh();
    window.addEventListener("nexus-plan-changed", reload);
    return () => window.removeEventListener("nexus-plan-changed", reload);
  }, []);
  return (
    <Snapshot.Provider value={data}>
      {message}
      {children}
    </Snapshot.Provider>
  );
}
export function Briefing({
  day,
  remaining,
  estimate,
}: {
  day: string;
  remaining: number;
  estimate: number;
}) {
  const data = useContext(Snapshot),
    prefs = useContext(Experience);
  const previous = useRef<number | undefined>(undefined);
  const [award, celebrate] = useState("");
  const unlocked = useRef<Set<string> | undefined>(undefined);
  useEffect(() => {
    if (data && prefs.rewards !== false) {
      if (previous.current && data.level > previous.current)
        celebrate("Level " + data.level + " reached");
      else if (unlocked.current) {
        const gained = data.awards.find(
          (a) => a.value >= a.goal && !unlocked.current?.has(a.title),
        );
        if (gained) celebrate("Earned · " + gained.title);
      }
      unlocked.current = new Set(
        data.awards.filter((a) => a.value >= a.goal).map((a) => a.title),
      );
      previous.current = data.level;
    }
  }, [data, prefs.rewards]);
  useEffect(() => {
    if (award) {
      const id = setTimeout(() => celebrate(""), 5200);
      return () => clearTimeout(id);
    }
  }, [award]);
  const record = data?.days.find((d) => d.date === day);
  return (
    <>
      <div className="briefing">
        <a href="#Daily%20Planner">
          <CalendarCheck />
          <span>
            <b>{remaining} remaining</b>
            {estimate > 0 ? " · " + estimate + " min planned" : ""}
          </span>
        </a>
        <a href={"#Analytics?date=" + day}>
          <Clock3 />
          <span>
            <b>{record ? record.minutes + " min" : "—"}</b> logged today
          </span>
        </a>
        <a href={data?.next ? "#Revision?part=" + data.next.id : "#Revision"}>
          <BookOpenCheck />
          <span>
            {data?.next ? (
              <>
                <b>{data.next.title}</b> ·{" "}
                {Date.parse(data.next.due) <= Date.now()
                  ? "Review due"
                  : "Next review"}
              </>
            ) : (
              "Choose a review"
            )}
          </span>
        </a>
        {data && prefs.rewards !== false && (
          <a href="#Achievements">
            <Sparkles />
            <span>
              <b>Level {data.level}</b> · {data.xp} XP
            </span>
          </a>
        )}
      </div>
      {award && (
        <div className="celebrate" role="status">
          <Trophy />
          {award}
        </div>
      )}
    </>
  );
}
export function Mastery() {
  const data = useContext(Snapshot);
  return (
    <a href="#Analytics" className="ringLink">
      <Ring
        label="Mastery"
        color="var(--green)"
        value={data?.mastery ?? null}
        detail={
          data?.assessed
            ? data.assessed +
              " of " +
              data.part_count +
              (data.part_count === 1 ? " part assessed" : " parts assessed")
            : "Awaiting evidence"
        }
      />
    </a>
  );
}
export function Focus() {
  const [end, setEnd] = useState(() =>
      Number(sessionStorage.getItem("nexus-focus") || 0),
    ),
    [problem, warn] = useState(""),
    [now, tick] = useState(Date.now()),
    [duration, set] = useState(25);
  useEffect(() => {
    if (!end) {
      sessionStorage.removeItem("nexus-focus");
      return;
    }
    sessionStorage.setItem("nexus-focus", String(end));
    if (end <= Date.now()) return;
    const id = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= end) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [end]);
  const s = Math.max(0, Math.ceil((end - now) / 1000));
  return (
    <section className="panel stack">
      <div className="row">
        <h2>Focus timer</h2>
        <button
          className="push"
          onClick={async (e) => {
            const panel = e.currentTarget.closest("section");
            try {
              warn("");
              if (document.fullscreenElement) await document.exitFullscreen();
              else await panel?.requestFullscreen();
            } catch {
              warn("Full screen unavailable. The timer still works here.");
            }
          }}
        >
          Toggle full screen
        </button>
      </div>
      {problem && <p role="status">{problem}</p>}
      {end ? (
        <>
          <h1>
            {s
              ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
              : "Session complete"}
          </h1>
          <button onClick={() => setEnd(0)}>Reset</button>
        </>
      ) : (
        <div className="row">
          <input
            style={{ width: 88 }}
            type="number"
            aria-label="Focus minutes"
            value={duration}
            min="1"
            max="180"
            onChange={(e) => set(+e.target.value)}
          />{" "}
          min
          <button
            disabled={
              !Number.isInteger(duration) || duration < 1 || duration > 180
            }
            onClick={() => {
              tick(Date.now());
              setEnd(Date.now() + duration * 60000);
            }}
          >
            Start
          </button>
        </div>
      )}
    </section>
  );
}
function AwardRecords({ records }: { records: Row[] }) {
  const [limit, show] = useState(0);
  if (!records.length) return null;
  return (
    <details onToggle={(e) => show(e.currentTarget.open ? 20 : 0)}>
      <summary>View evidence ({records.length})</summary>
      {records.slice(0, limit).map((record, index) => (
        <p key={index}>
          {record.previous && (
            <>
              <a href={"#Quizzes?attempt=" + record.previous}>Earlier</a>
              {" · "}
            </>
          )}
          {record.attempt ? (
            <a href={"#Quizzes?attempt=" + record.attempt}>{record.label} →</a>
          ) : (
            <a
              href={
                "#Analytics?date=" +
                record.date +
                (record.metric === "xp" ? "&measure=xp" : "")
              }
            >
              {record.date}
              {record.label ? " · " + record.label : ""} →
            </a>
          )}
        </p>
      ))}
      {limit > 0 && records.length > limit && (
        <button onClick={() => show(limit + 20)}>Show more records</button>
      )}
    </details>
  );
}

type Rewards = Pick<Trends, "level" | "xp" | "streak" | "awards" | "best"> & {
  rewards: Row[];
};
function Achievements() {
  const { data, message } = useData<Rewards>("insights?view=achievements");
  if (!data) return <>{message}Loading…</>;
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>PERSONAL RECORDS</small>
          <h1>Achievements</h1>
        </div>
      </header>

      <div className="grid">
        {[
          [Star, "Level", data.level],
          [Trophy, "Total XP", data.xp],
          [Flame, "Day streak", data.streak],
        ].map(([Icon, label, value]: any) => (
          <div className="panel stack" key={label}>
            <small>
              <Icon />
              {label}
            </small>
            <h1>{value}</h1>
          </div>
        ))}
      </div>
      <progress aria-label="Level progress" value={data.xp % 100} max={100} />
      {data.best && (
        <a className="panel" href={"#Analytics?date=" + data.best.date}>
          <Clock3 />
          Personal best · {data.best.minutes} min logged on {data.best.date} →
        </a>
      )}
      <p>
        {100 - (data.xp % 100)} XP until your next level · Maximum 75 XP per
        personal day
      </p>
      <div className="grid">
        {data.awards.map((a) => (
          <section
            className={"panel stack " + (a.value >= a.goal ? "unlocked" : "")}
            key={a.title}
          >
            <Trophy />
            <h2>{a.title}</h2>
            <progress
              aria-label={a.title}
              value={Math.min(a.value, a.goal)}
              max={a.goal}
            />
            <span>
              {a.value >= a.goal ? "Earned · " : ""}
              {a.unit && a.unit + " · "}
              {a.value >= a.goal ? a.value : a.value + " / " + a.goal}
            </span>
            <AwardRecords records={a.sources} />
          </section>
        ))}
      </div>
      <details>
        <summary>Reward history</summary>
        {data.rewards.map((d) => (
          <div className="line" key={d.date}>
            <a href={"#Analytics?date=" + d.date + "&measure=xp"}>
              {d.date} · {d.xp} XP →
            </a>{" "}
            {d.awards.map((a: Row) => a.reason + " +" + a.points).join(", ")}
          </div>
        ))}
      </details>
    </div>
  );
}

export function Insights({ page }: { page: string }) {
  return page === "Achievements" ? <Achievements /> : <Analytics />;
}
function Analytics() {
  const { data, message } = useData<Trends>("insights");
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [field, metric] = useState(() =>
      new URLSearchParams(location.hash.split("?")[1]).get("measure") === "xp"
        ? "xp"
        : "minutes",
    ),
    [date, select] = useState(
      () => new URLSearchParams(location.hash.split("?")[1]).get("date") ?? "",
    ),
    [span, period] = useState(0),
    [goal, pickGoal] = useState(""),
    [subject, pickSubject] = useState("");
  if (!data) return <>{message}Loading…</>;
  const days = data.days
    .filter(
      (d) =>
        (!from || d.date >= from) &&
        (!to || d.date <= to) &&
        (!span ||
          Date.parse(data.days.at(-1)?.date) - Date.parse(d.date) <
            span * 86400000),
    )
    .map((d) => {
      if (!goal) return d;
      const work = d.work.filter((w: Row) => w.goal_id === goal);
      return {
        ...d,
        work,
        minutes: work.reduce((m: number, w: Row) => m + w.minutes, 0),
      };
    });
  const studyTime = new Map<
    string,
    { title: string; minutes: number; sessions: Row[] }
  >();
  for (const day of days)
    for (const activity of day.work as Row[]) {
      if (!activity.minutes) continue;
      const key = activity.subject_id ?? "";
      const group = studyTime.get(key) ?? {
        title: activity.subject_title || "Unassigned",
        minutes: 0,
        sessions: [] as Row[],
      };
      group.minutes += activity.minutes;
      group.sessions.push({ ...activity, date: day.date });
      studyTime.set(key, group);
    }
  const topics = data.parts.filter((p) => !subject || p.subject_id === subject);
  const sorted = topics
    .filter((p) => p.count)
    .sort((a, b) => a.mastery - b.mastery);
  const picked = days.find((d) => d.date === date) ?? days.at(-1);
  const max = Math.max(1, ...days.map((d) => d[field] ?? 0));
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>PERSONAL RECORDS</small>
          <h1>Analytics</h1>
        </div>
      </header>

      <div className="panel stack">
        <div className="row">
          <h2>Daily trends</h2>
          <label>
            Range
            <select
              value={span}
              onChange={(e) => period(Number(e.target.value))}
            >
              {["All time", "Today", "7 days", "30 days", "365 days"].map(
                (s, i) => (
                  <option key={s} value={[0, 1, 7, 30, 365][i]}>
                    {s}
                  </option>
                ),
              )}
            </select>
          </label>
          <label className="push">
            From
            <input type="date" onChange={(e) => start(e.target.value)} />
          </label>
          <label>
            Through
            <input type="date" onChange={(e) => end(e.target.value)} />
          </label>
          <label>
            Measure
            <select
              value={field}
              onChange={(e) => {
                pickGoal("");
                metric(e.target.value);
              }}
            >
              <option value="minutes">Recorded minutes</option>
              <option value="progress">Required progress</option>
              <option value="xp">XP</option>
              <option value="quiz">Quiz average</option>
            </select>
          </label>
        </div>
        {field === "minutes" && (
          <label>
            Filter logged time by goal
            <select value={goal} onChange={(e) => pickGoal(e.target.value)}>
              <option value="">All activities</option>
              {data.goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <p>
          {days.length} recorded {days.length === 1 ? "day" : "days"} ·{" "}
          {days.reduce((n, d) => n + d.minutes, 0)} min ·{" "}
          {quizzes(days.reduce((n, d) => n + d.scores.length, 0))}
        </p>
        {from && to && from > to && (
          <p role="alert">Choose a start date before the end date.</p>
        )}
        <div className="bars" aria-label="Daily values" role="group">
          {days.map((d) => (
            <button
              key={d.date}
              title={d.date + " · " + (d[field] ?? "No data")}
              onClick={() => select(d.date)}
              style={{ height: ((d[field] ?? 0) / max) * 95 + 3 + "%" }}
              aria-pressed={picked?.date === d.date}
              aria-label={d.date + " " + (d[field] ?? "No data")}
            />
          ))}
        </div>
        <h3>Activity heatmap</h3>
        <div className="tiles">
          {days.map((d) => (
            <button
              key={d.date}
              aria-pressed={picked?.date === d.date}
              aria-label={d.date + " · " + d.work.length + " activities"}
              title={d.date + " · " + d.work.length + " activities"}
              onClick={() => select(d.date)}
              style={{ opacity: Math.min(1, 0.2 + 0.15 * d.work.length) }}
            />
          ))}
        </div>
        {picked ? (
          <>
            <b>
              {picked.date} · {picked[field] ?? "No data"} {field} ·{" "}
              {quizzes(picked.scores.length)}
            </b>
            <div className="row">
              {picked.assessments?.map((a: Row) => (
                <a key={a.id} href={"#Quizzes?attempt=" + a.id}>
                  {a.mode} · {a.score}% →
                </a>
              ))}
            </div>
            {field === "xp" &&
              picked.awards.map((a: Row, i: number) => (
                <p key={i}>
                  {a.reason} · {a.points} XP
                </p>
              ))}
            {picked.work.map((w: Row) => (
              <div key={w.id}>
                {w.title} · {w.minutes} min
              </div>
            ))}
          </>
        ) : (
          <p>No recorded days in this range.</p>
        )}
      </div>
      <section className="panel stack">
        <h2>Study time by subject</h2>
        <p>
          Logged minutes for the selected dates and goal. Expand a subject for
          its original activity records.
        </p>
        {studyTime.size === 0 && (
          <p>Choose a study subject when reporting a session.</p>
        )}
        {Array.from(studyTime)
          .sort((a, b) => b[1].minutes - a[1].minutes)
          .map(([id, group]) => (
            <details key={id}>
              <summary>
                {group.title} · {group.minutes} min
              </summary>
              {group.sessions.map((r) => (
                <div className="line" key={r.id}>
                  {r.date} · {r.title} · {r.minutes} min{" "}
                  {r.subject_title && " · " + r.subject_title} {r.note}
                </div>
              ))}
            </details>
          ))}
      </section>
      <section className="panel stack">
        <h2>Knowledge by part</h2>
        <label>
          Subject
          <select value={subject} onChange={(e) => pickSubject(e.target.value)}>
            <option value="">All subjects</option>
            {[
              ...new Map(
                data.parts.map((p) => [p.subject_id, p.subject]),
              ).entries(),
            ].map(([id, s]) => (
              <option value={id} key={id}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <LearningCharts topics={topics} dates={days.map((d) => d.date)} />
        {sorted.length >= 2 && (
          <p>
            Strongest · {sorted.at(-1)?.title}　Lowest · {sorted[0].title}
          </p>
        )}
        {topics.map((p) => (
          <div key={p.id}>
            <b>{p.title}</b>
            <progress
              aria-label={p.title + " mastery"}
              max={100}
              value={p.mastery ?? 0}
            />
            <p>
              {p.count} sessions · mastery {p.mastery ?? "—"} · retention{" "}
              {p.retention ?? "—"}
            </p>
          </div>
        ))}
        <a href="#Quizzes">Inspect quiz history →</a>
      </section>
    </div>
  );
}

export function Suggestions({
  week,
  news,
}: {
  week?: boolean;
  news?: boolean;
}) {
  const prefs = useContext(Experience);
  const data = useContext(Snapshot);
  if (!data) return null;
  if (news)
    return (
      <section className="panel stack">
        <h2>News</h2>
        {data.headlines.map((h) => (
          <a key={h.title} href="#News">
            {h.category} · {h.title}
          </a>
        ))}
        <a href="#News">Choose sources and read →</a>
      </section>
    );
  if (week) {
    const latest = data.days.at(-1)?.date;
    const range = data.days.filter(
      (d) => Date.parse(latest) - Date.parse(d.date) < 7 * 86400000,
    );
    const last = data.latest_score;
    return (
      <section className="panel stack">
        <div className="row">
          <h2>Last seven days</h2>
          <a className="push" href="#Analytics">
            {range.reduce((m, d) => m + d.minutes, 0)} min →
          </a>
        </div>
        <div className="weekBars">
          {range.map((d) => (
            <a
              key={d.date}
              href={"#Analytics?date=" + d.date}
              title={d.date + " · " + d.minutes + " min"}
              aria-label={d.date + " · " + d.minutes + " min"}
            >
              <strong>{d.minutes}</strong>
              <i
                style={{
                  height:
                    3 +
                    (d.minutes / Math.max(...range.map((x) => x.minutes), 1)) *
                      50,
                }}
              />
              {new Date(d.date + "T12:00:00").toLocaleDateString("en", {
                weekday: "short",
              })}
            </a>
          ))}
        </div>
        {prefs.rewards !== false && (
          <a href="#Achievements">
            Level {data.level} · {data.xp} XP · {data.streak} day streak
          </a>
        )}
        <a href="#Quizzes">
          {last != null ? "Latest quiz · " + last + "%" : "Quiz history →"}
        </a>
      </section>
    );
  }
  return (
    <section className="panel stack">
      <h2>Up next</h2>
      {data.reminders.map((r, i) => (
        <a href="#Calendar" key={i}>
          {r}
        </a>
      ))}
      {data.deadlines.map((t, i) => (
        <a href="#Calendar" key={i}>
          {t}
        </a>
      ))}
      {data.next ? (
        <a href={"#Revision?part=" + data.next.id}>
          Review {data.next.title} ·{" "}
          {new Date(data.next.due).toLocaleDateString()}
        </a>
      ) : (
        <a href="#Revision">Choose a subject to review →</a>
      )}
      {data.proposals.map((p, i) => (
        <a href="#AI%20Mentor" key={i}>
          {p}
        </a>
      ))}
    </section>
  );
}

function LearningCharts({ topics, dates }: { topics: Row[]; dates: string[] }) {
  const [part, select] = useState(""),
    [difficulty, setDifficulty] = useState(""),
    [mode, choose] = useState("");
  const range = new Set(dates);
  const selected =
    topics.find((p) => p.id === part) ??
    topics.find((p) => p.count) ??
    topics[0];
  const history: Row[] = (selected?.history ?? [])
    .filter(
      (h: Row) =>
        range.has(h.date) &&
        (!difficulty || h.difficulty === difficulty) &&
        (!mode || h.mode === mode),
    )
    .reverse();
  const dimensions = topics.filter((p) => p.count).slice(0, 8);
  function polygon(max = false) {
    return dimensions
      .map((p, i) => {
        const angle = (2 * Math.PI * i) / dimensions.length - Math.PI / 2,
          r = max ? 100 : p.mastery;
        return [120 + Math.cos(angle) * r, 120 + Math.sin(angle) * r].join(",");
      })
      .join(" ");
  }
  return (
    <>
      <section className="knowledgeMap">
        <h3>Knowledge map</h3>
        {!topics.length && <p>Add a subject and part to start a map.</p>}
        {[...new Set(topics.map((p) => p.subject_id))].map((id) => {
          const group = topics.filter((p) => p.subject_id === id);
          return (
            <details key={id} open={group.some((p) => p.id === selected?.id)}>
              <summary>
                {group[0].subject} · {group.filter((p) => p.count).length}/
                {group.length} assessed
              </summary>
              <div className="row">
                {group.map((p) => (
                  <button
                    key={p.id}
                    aria-pressed={p.id === selected?.id}
                    onClick={() => select(p.id)}
                  >
                    {p.title} · {p.signals.band}{" "}
                    {p.mastery != null ? p.mastery + "%" : ""}
                  </button>
                ))}
              </div>
            </details>
          );
        })}
        {selected && (
          <p>
            {selected.title} · {selected.signals.missed_sessions} sessions with
            mistakes · {selected.count} assessed{" "}
            <a href={"#Revision?part=" + selected.id}>Review part →</a>
          </p>
        )}
      </section>
      {dimensions.length >= 3 && (
        <div className="grid">
          <svg
            viewBox="0 0 240 240"
            role="img"
            aria-label="Mastery by assessed part clockwise from the top"
            style={{ width: "100%", maxWidth: 260 }}
          >
            <polygon
              points={polygon(true)}
              fill="none"
              stroke="var(--line)"
              strokeWidth={2}
            />
            <polygon
              points={polygon()}
              fill="var(--aqua)"
              fillOpacity=".21"
              stroke="var(--aqua)"
              strokeWidth={2}
            />
          </svg>
          <div>
            <h3>Mastery · clockwise from top</h3>
            {dimensions.map((p) => (
              <p key={p.id}>
                {p.title} · {p.mastery}%
              </p>
            ))}
          </div>
        </div>
      )}
      {!!selected && (
        <>
          <div className="grid">
            <label>
              Part
              <select
                onChange={(e) => select(e.target.value)}
                value={selected.id}
              >
                {topics.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Difficulty
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="">Any difficulty</option>
                {["Easy", "Medium", "Hard"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Assessment type
              <select value={mode} onChange={(e) => choose(e.target.value)}>
                <option value="">All assessments</option>
                <option value="recall">Delayed recall</option>
                <option value="review">Review</option>
                <option value="combined">Combined</option>
              </select>
            </label>
          </div>
          {history.length > 1 && (
            <svg
              viewBox="0 0 800 115"
              role="img"
              aria-label="Rolling mastery across selected assessments, from zero to one hundred percent"
            >
              {[0, 50, 100].map((v) => (
                <line
                  key={v}
                  x1={10}
                  x2={790}
                  y1={v + 7}
                  y2={v + 7}
                  stroke="var(--line)"
                />
              ))}
              <polyline
                fill="none"
                stroke="var(--aqua)"
                strokeWidth={3}
                points={history
                  .map(
                    (h, i) =>
                      10 +
                      (i * 780) / (history.length - 1) +
                      "," +
                      (107 - h.mastery),
                  )
                  .join(" ")}
              />
            </svg>
          )}
          <details>
            <summary>
              {history.length} graded{" "}
              {history.length === 1 ? "assessment" : "assessments"} ·{" "}
              {history.reduce((n, h) => n + h.misses, 0)} incorrect or partial
              answers
            </summary>
            {history.map((h) => (
              <p key={h.id}>
                {h.date} · {h.difficulty} · {h.mode} · Score {h.score}% ·
                Rolling mastery {h.mastery}% · {h.seconds} s elapsed{" "}
                <a href={"#Quizzes?attempt=" + h.id}>Open assessment →</a>
              </p>
            ))}
          </details>
        </>
      )}
    </>
  );
}
