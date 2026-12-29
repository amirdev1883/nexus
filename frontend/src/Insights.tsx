import { useState, useEffect } from "react";
import { Trophy, Flame, Star } from "lucide-react";
import { type Row, useData, Ring } from "./ui";
interface Trends {
  days: Row[];
  mastery: number | null;
  parts: Row[];
  assessed: number;
  streak: number;
  xp: number;
  level: number;
  awards: Row[];
  next: Row | null;
  proposals: string[];
  reminders: string[];
}
export function Mastery() {
  const { data } = useData<Trends>("insights");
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
      <h2>Focus timer</h2>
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
    [date, select] = useState("");
  if (!data) return <>{message}Loading…</>;
  const days = data.days.filter(
    (d) => (!from || d.date >= from) && (!to || d.date <= to),
  );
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
                <select onChange={(e) => metric(e.target.value)}>
                  <option value="minutes">Recorded minutes</option>
                  <option value="progress">Required progress</option>
                  <option value="xp">XP</option>
                </select>
              </label>
            </div>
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
            {data.parts.map((p) => (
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

export function Suggestions() {
  const { data } = useData<Trends>("insights");
  if (!data) return null;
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
