import { Experience } from "./Experience";
import {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useEffect,
} from "react";
import { Trophy, Flame, Star } from "lucide-react";
import { type Row, useData, Ring } from "./ui";
interface Trends {
  days: Row[];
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
  headlines: { title: string; category: string }[];
}
const Snapshot = createContext<Trends | undefined>(undefined);
export function DashboardData({ children }: { children: ReactNode }) {
  const { data, message } = useData<Trends>("insights");
  return (
    <Snapshot.Provider value={data}>
      {message}
      {children}
    </Snapshot.Provider>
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
            ? data.assessed + " of " + data.parts.length + " parts assessed"
            : "Awaiting evidence"
        }
      />
    </a>
  );
}
export function Focus() {
  const [end, setEnd] = useState(0),
    [now, tick] = useState(Date.now()),
    [duration, set] = useState(25);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => tick(Date.now()), 1000);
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
            if (document.fullscreenElement) await document.exitFullscreen();
            else await panel?.requestFullscreen();
          }}
        >
          Toggle full screen
        </button>
      </div>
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
            disabled={duration < 1 || duration > 180}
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
export function Insights({ page }: { page: string }) {
  const { data, message } = useData<Trends>("insights");
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [field, metric] = useState("minutes"),
    [date, select] = useState(""),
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
  const topics = data.parts.filter((p) => !subject || p.subject === subject);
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
          <h1>{page}</h1>
        </div>
      </header>
      {page === "Achievements" ? (
        <>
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
          <progress value={data.xp % 100} max={100} />
          <p>
            {100 - (data.xp % 100)} XP until your next level · Maximum 75 XP per
            personal day
          </p>
          <div className="grid">
            {data.awards.map((a) => (
              <section
                className={
                  "panel stack " + (a.value >= a.goal ? "unlocked" : "")
                }
                key={a.title}
              >
                <Trophy />
                <h2>{a.title}</h2>
                <progress value={a.value} max={a.goal} />
                {a.value >= a.goal ? "Earned" : a.value + " / " + a.goal}
              </section>
            ))}
          </div>
          <details>
            <summary>Reward history</summary>
            {days
              .filter((d) => d.xp)
              .map((d) => (
                <div className="line" key={d.date}>
                  {d.date} · {d.xp} XP ·{" "}
                  {d.awards
                    .map((a: Row) => a.reason + " +" + a.points)
                    .join(", ")}
                </div>
              ))}
          </details>
        </>
      ) : (
        <>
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
              {days.length} recorded days ·{" "}
              {days.reduce((n, d) => n + d.minutes, 0)} min ·{" "}
              {days.reduce((n, d) => n + d.scores.length, 0)} quizzes
            </p>
            <div className="bars">
              {days.map((d) => (
                <button
                  key={d.date}
                  title={d.date + " · " + (d[field] ?? "No data")}
                  onClick={() => select(d.date)}
                  style={{ height: ((d[field] ?? 0) / max) * 95 + 3 + "%" }}
                  aria-label={d.date + " " + (d[field] ?? "No data")}
                />
              ))}
            </div>
            <h3>Activity heatmap</h3>
            <div className="tiles">
              {days.map((d) => (
                <button
                  key={d.date}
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
                  {picked.scores.length} quizzes
                </b>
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
            <h2>Knowledge by part</h2>
            <label>
              Subject
              <select
                value={subject}
                onChange={(e) => pickSubject(e.target.value)}
              >
                <option value="">All subjects</option>
                {[...new Set(data.parts.map((p) => p.subject))].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {sorted.length >= 2 && (
              <p>
                Strongest · {sorted.at(-1)?.title}　Lowest · {sorted[0].title}
              </p>
            )}
            {topics.map((p) => (
              <div key={p.id}>
                <b>{p.title}</b>
                <progress max={100} value={p.mastery ?? 0} />
                <p>
                  {p.count} sessions · mastery {p.mastery ?? "—"} · retention{" "}
                  {p.retention ?? "—"}
                </p>
              </div>
            ))}
            <a href="#Quizzes">Inspect quiz history →</a>
          </section>
        </>
      )}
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
    const last = data.days.filter((d) => d.scores.length).at(-1);
    return (
      <section className="panel stack">
        <div className="row">
          <h2>Last seven days</h2>
          <a className="push" href="#Analytics">
            {range.reduce((m, d) => m + d.minutes, 0)} min →
          </a>
        </div>
        <div className="tiles">
          {range.map((d) => (
            <a
              href="#Analytics"
              key={d.date}
              title={d.date}
              aria-label={d.date + " · " + d.minutes + " min"}
              style={{
                height: 24,
                borderRadius: 4,
                background: "var(--aqua)",
                opacity: Math.min(1, 0.2 + 0.15 * d.work.length),
              }}
            />
          ))}
        </div>
        {prefs.rewards !== false && (
          <a href="#Achievements">
            Level {data.level} · {data.xp} XP · {data.streak} day streak
          </a>
        )}
        <a href="#Quizzes">
          {last
            ? "Latest quiz · " + last.scores.at(-1) + "%"
            : "Quiz history →"}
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
      {data.next ? (
        <a href="#Revision">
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
