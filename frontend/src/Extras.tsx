import { useState, useContext, useEffect } from "react";
import { Jobs } from "./Library";
import { Discuss } from "./Discuss";
import { Experience } from "./Experience";
import {
  Form,
  type Field,
  type Row,
  useData,
  selectedRecord,
  useRecordFocus,
  refOf,
  title,
  note,
  minutes,
} from "./ui";
import { ChevronRight, ChevronLeft, ExternalLink } from "lucide-react";
interface Extra {
  today: string;
  events: Row[];
  archived_events: Row[];
  archived_challenges: Row[];
  milestones: Row[];
  reminders: string[];
  challenges: Row[];
  goals: Row[];
  feeds: Row[];
  catalog: string[];
  articles: Row[];
  jobs: Row[];
  briefs: Row[];
}
const parse = (s: string) => new Date(s + "T12:00Z");
const iso = (d: Date) => d.toISOString().slice(0, 10);
function appears(e: Row, date: string) {
  return (
    e.date <= date &&
    (e.date === date ||
      e.repeat === "Daily" ||
      (e.repeat === "Weekly" &&
        parse(date).getUTCDay() === parse(e.date).getUTCDay()) ||
      (e.repeat === "Monthly" && e.date.slice(-2) === date.slice(-2)))
  );
}
export function Extras({ page }: { page: string }) {
  const { data, message, submit, refresh } = useData<Extra>("extras/workspace");
  const prefs = useContext(Experience);
  useRecordFocus(!!data);
  const seed =
    new URLSearchParams(location.hash.split("?")[1]).get("date") ?? "";
  const [day, select] = useState(() =>
      page === "Calendar" &&
      /^\d{4}-\d{2}-\d{2}$/.test(seed) &&
      !isNaN(+parse(seed))
        ? seed
        : "",
    ),
    [q, find] = useState(
      page === "News" && !selectedRecord() ? String(prefs.interests ?? "") : "",
    ),
    [filter, choose] = useState("All"),
    [range, view] = useState("Month");
  useEffect(() => {
    if (
      page === "News" &&
      data?.jobs.some((j) => ["running", "queued"].includes(j.state))
    ) {
      const id = setTimeout(refresh, 2500);
      return () => clearTimeout(id);
    }
  }, [page, data]);
  if (!data) return <>{message}Loading…</>;
  const date = day || data.today,
    d = parse(date),
    year = d.getUTCFullYear(),
    month = d.getUTCMonth(),
    first = new Date(Date.UTC(year, month, 1)),
    offset = (first.getUTCDay() + 6) % 7;
  const dates = Array.from(
    { length: range === "Month" ? 42 : range === "Week" ? 7 : 1 },
    (_, i) =>
      iso(
        new Date(
          (range === "Month" ? first : d).getTime() +
            86400000 *
              (i -
                (range === "Month"
                  ? offset
                  : range === "Week"
                    ? (d.getUTCDay() + 6) % 7
                    : 0)),
        ),
      ),
  );
  const challenges = data.challenges.filter((c) =>
    (c.title + c.category + c.platform + c.difficulty + c.assistance)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const articles = data.articles.filter(
    (a) =>
      q
        .toLowerCase()
        .split(",")
        .some((term) =>
          [
            a.title,
            a.excerpt,
            data.feeds.find((f) => f.id === a.feed_id)?.title,
          ]
            .join(" ")
            .toLowerCase()
            .includes(term.trim()),
        ) &&
      (filter === "All" ||
        filter === a.category ||
        (filter === "Saved" && a.saved) ||
        (filter === "Unread" && !a.read)),
  );
  function edit(kind: string, fields: Field[], r?: Row) {
    return (
      <Form
        button={r ? "Edit" : "Add " + kind}
        primary={!r}
        fields={r ? [...fields, ["archived", "Archive", "checkbox"]] : fields}
        initial={
          r
            ? { ...r, goal: r.goal_id }
            : { date, clock: "09:00", repeat: "Once", remind: 15, minutes: 0 }
        }
        submit={(v) => submit({ kind, ...(r && refOf(r)), ...v })}
      />
    );
  }
  const challenge = (r?: Row) =>
    edit(
      "challenge",
      [
        title,
        ["date", "Completed", "date!"],
        ["platform", "Platform", "text!"],
        ["category", "Category", "text!"],
        ["difficulty", "Difficulty", "text!"],
        [
          "assistance",
          "Assistance",
          "text!",
          ["Independent", "Hints", "Guided"],
        ],
        minutes,
        [
          "goal",
          "Preparation goal",
          "text",
          data.goals.filter((g) => !g.archived || g.id === r?.goal_id),
        ],
        note,
      ],
      r,
    );
  const event = (r?: Row) =>
    edit(
      "event",
      [
        title,
        ["date", "Date", "date!"],
        ["clock", "Time", "time!"],
        ["repeat", "Repeat", "text!", ["Once", "Daily", "Weekly", "Monthly"]],
        ["remind", "Remind minutes before", "number!"],
        note,
      ],
      r,
    );
  const archived =
    page === "Calendar"
      ? data.archived_events
      : page === "CTF Progress"
        ? data.archived_challenges
        : [];
  const events = (s: string) => data.events.filter((e) => appears(e, s));
  const milestones = (s: string) =>
    data.milestones.filter((e) => e.target === s);
  function move(x: number) {
    select(
      iso(
        range === "Month"
          ? new Date(Date.UTC(year, month + x, 1))
          : new Date(d.getTime() + 86400000 * x * (range === "Week" ? 7 : 1)),
      ),
    );
  }
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>WORKSPACE</small>
          <h1>{page}</h1>
        </div>
        {page === "Calendar" ? (
          event()
        ) : page === "News" ? (
          <button onClick={refresh}>Reload saved articles</button>
        ) : (
          challenge()
        )}
      </header>
      {!!archived.length && (
        <details className="panel">
          <summary>
            Archived {page === "Calendar" ? "events" : "challenges"} ·{" "}
            {archived.length}
          </summary>
          {archived.map((r) => (
            <div className="line" id={"record-" + r.id} key={r.id}>
              {r.date} · {r.title}{" "}
              <button
                className="push"
                onClick={() =>
                  submit({
                    kind: page === "Calendar" ? "event" : "challenge",
                    ...refOf(r),
                    archived: false,
                  })
                }
              >
                Restore
              </button>
            </div>
          ))}
        </details>
      )}
      {page === "Calendar" ? (
        <>
          {data.reminders.map((r, i) => (
            <div key={i} className="panel notice">
              Reminder · {r}
            </div>
          ))}
          <section className="panel stack">
            <div className="row">
              <button aria-label="Previous" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <h2>
                {d.toLocaleDateString("en-CA", {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </h2>
              <button aria-label="Next" onClick={() => move(1)}>
                <ChevronRight />
              </button>
              <button onClick={() => select(data.today)}>Today</button>
              <span className="push" />
              {["Day", "Week", "Month"].map((s) => (
                <button
                  key={s}
                  onClick={() => view(s)}
                  className={s === range ? "primary" : ""}
                >
                  {s}
                </button>
              ))}
            </div>
            <div
              className="calendar"
              style={{
                gridTemplateColumns:
                  range === "Day" ? "1fr" : "repeat(7,minmax(0,1fr))",
              }}
            >
              {dates.map((s) => (
                <button
                  key={s}
                  className={s === date ? "primary" : ""}
                  onClick={() => select(s)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const r = data.events.find(
                      (x) => x.id === e.dataTransfer.getData("text/plain"),
                    );
                    if (r && r.repeat === "Once")
                      submit({ kind: "event", ...refOf(r), date: s });
                  }}
                >
                  <span>
                    {parse(s).toLocaleDateString("en-CA", {
                      weekday: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    })}
                  </span>
                  {events(s).map((r) => (
                    <span
                      draggable={r.repeat === "Once"}
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", r.id)
                      }
                      key={r.id}
                    >
                      {r.clock.slice(0, 5)} {r.title}
                    </span>
                  ))}
                  {milestones(s).map((m) => (
                    <span key={m.id}>◆ {m.title}</span>
                  ))}
                </button>
              ))}
            </div>
          </section>
          <section className="panel">
            <h2>{date}</h2>
            {events(date).map((e) => (
              <div className="line" id={"record-" + e.id} key={e.id}>
                {e.clock.slice(0, 5)} · {e.title} · {e.repeat} {e.note}
                {event(e)}
              </div>
            ))}
            {milestones(date).map((m) => (
              <p key={m.id}>{m.title}</p>
            ))}
          </section>
        </>
      ) : page === "CTF Progress" ? (
        <>
          <input
            type="search"
            placeholder="Filter challenges"
            value={q}
            onChange={(e) => find(e.target.value)}
          />
          <div className="grid">
            {[
              ["Completed", challenges.length],
              [
                "Independent",
                challenges.length
                  ? Math.round(
                      (challenges.filter((c) => c.assistance === "Independent")
                        .length *
                        100) /
                        challenges.length,
                    ) + "%"
                  : "—",
              ],
              ["Minutes", challenges.reduce((n, c) => n + c.minutes, 0)],
            ].map(([label, n]) => (
              <section className="panel" key={label}>
                <small>{label}</small>
                <h1>{n}</h1>
              </section>
            ))}
          </div>
          <section className="panel stack">
            <h2>Practice by category</h2>
            <p>
              {new Set(challenges.map((c) => c.date)).size} distinct practice
              days
            </p>
            {[...new Set<string>(challenges.map((c) => c.category))].map(
              (category) => {
                const list = challenges.filter((c) => c.category === category);
                return (
                  <div className="line" key={category}>
                    <b>{category}</b>
                    <progress
                      aria-label={category}
                      max={challenges.length}
                      value={list.length}
                    />
                    <span>{list.length} completed</span>
                  </div>
                );
              },
            )}
          </section>
          <section className="panel">
            <h2>Practice log</h2>
            {challenges.map((c) => (
              <div className="line" id={"record-" + c.id} key={c.id}>
                <div>
                  <b>{c.title}</b>
                  <p>
                    {c.date} · {c.platform} · {c.category} · {c.difficulty} ·{" "}
                    {c.assistance} · {c.minutes} min
                  </p>
                  <p>{c.note}</p>
                </div>
                {challenge(c)}
              </div>
            ))}
          </section>
        </>
      ) : (
        <>
          <section className="panel stack">
            <h2>Public feeds</h2>
            <p>
              Daily reading target · {Number(prefs.readingMinutes ?? 10)}{" "}
              minutes. Adjust it in Settings.
            </p>
            <p>
              Enable a source to fetch the public feed from your laptop every
              six hours. The worker checks for new subscriptions each minute.
            </p>
            {data.catalog.map((title) => {
              const f = data.feeds.find((f) => f.title === title);
              return (
                <div key={title} className="row">
                  <b>{title}</b>
                  <p>{f?.status}</p>
                  <button
                    className="push"
                    onClick={() =>
                      submit({ kind: "feed", title, ...(f && refOf(f)) })
                    }
                  >
                    {f?.enabled ? "Disable" : "Enable"}
                  </button>
                </div>
              );
            })}
          </section>
          <div className="grid">
            <input
              type="search"
              placeholder="Filter interests"
              value={q}
              onChange={(e) => find(e.target.value)}
            />
            <select
              aria-label="Article filter"
              value={filter}
              onChange={(e) => choose(e.target.value)}
            >
              {["All", "Cybersecurity", "Technology", "Unread", "Saved"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </div>
          <section className="panel stack">
            <h2>Reading brief</h2>
            <p>
              Separate topics or sources with commas. Requesting a brief sends
              the headlines, dates and excerpts of up to 20 matching articles to
              your AI provider. Allow roughly two minutes per story.
            </p>
            <button
              disabled={
                !articles.length ||
                data.jobs.some((j) => ["running", "queued"].includes(j.state))
              }
              onClick={() =>
                submit({
                  kind: "brief",
                  articles: articles.slice(0, 20).map((a) => a.id),
                })
              }
            >
              Prioritize and group coverage
            </button>
            <Jobs jobs={data.jobs} />
            {data.briefs.map((brief, index) => (
              <details key={brief.id} open={index === 0}>
                <summary>
                  AI brief · {new Date(brief.created).toLocaleString()} ·{" "}
                  {brief.model}
                </summary>
                {brief.stories.length === 0 && (
                  <p>No significant stories identified in this selection.</p>
                )}
                {brief.stories.map((story: Row, i: number) => (
                  <article className="stack" key={i}>
                    <h3>
                      {story.priority} importance{" "}
                      {story.event_date && " · Event " + story.event_date}
                    </h3>
                    <p>{story.summary}</p>
                    <p>{story.relevance}</p>
                    {story.sources.map((id: string) => {
                      const source = data.articles.find((a) => a.id === id);
                      return (
                        source && (
                          <a
                            key={id}
                            href={source.link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {source.title} ·{" "}
                            {source.published?.slice(0, 10) ?? "Undated"}{" "}
                            <ExternalLink />
                          </a>
                        )
                      );
                    })}
                  </article>
                ))}
              </details>
            ))}
          </section>
          {articles.length === 0 && (
            <p>No matching articles. Check your filters and subscriptions.</p>
          )}
          {articles.map((a) => (
            <section className="panel stack" id={"record-" + a.id} key={a.id}>
              <small>
                {a.category} ·{" "}
                {data.feeds.find((f) => f.id === a.feed_id)?.title} ·{" "}
                {a.published?.slice(0, 10) ?? "Undated"}
              </small>
              <h2>
                <a href={a.link} target="_blank" rel="noreferrer">
                  {a.title}
                  <ExternalLink />
                </a>
              </h2>
              <p>{a.excerpt}</p>
              <Discuss excerpt={a.title + "\n" + a.excerpt} />
              <div className="row">
                {["read", "saved"].map((field) => (
                  <button
                    key={field}
                    onClick={() =>
                      submit({
                        kind: "article",
                        ...refOf(a),
                        [field]: !a[field],
                      })
                    }
                  >
                    {field === "read"
                      ? a.read
                        ? "Mark unread"
                        : "Mark read"
                      : a.saved
                        ? "Unsave"
                        : "Save article"}
                  </button>
                ))}
                {a.insight ? (
                  <article>AI · {a.insight}</article>
                ) : (
                  <button
                    onClick={() => submit({ kind: "news", article: a.id })}
                  >
                    Why it matters
                  </button>
                )}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
