import { Experience } from "./Experience";
import { useContext, useState, useEffect } from "react";
import { type Row, useData, Form, refOf, type Field, note } from "./ui";
import { Discuss } from "./Discuss";
import { Rich } from "./Markdown";
import { Jobs, Version } from "./Library";
function SourceReview({ id }: { id: string }) {
  const [open, set] = useState(false);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>Review original summary and sources</summary>
      {open && <Version id={id} />}
    </details>
  );
}
type Data = {
  parts: Row[];
  summaries: Row[];
  jobs: Row[];
  attempts: Row[];
  index: Row[];
  previous?: number;
  more?: boolean;
  offset: number;
  saved?: Row[];
};
const fields: Field[] = [
  ["count", "Questions (1–20)", "number!"],
  ["difficulty", "Difficulty", "text!", ["Easy", "Medium", "Hard", "Adaptive"]],
  [
    "type",
    "Format",
    "text!",
    [
      "mixed",
      "single",
      "multi",
      "boolean",
      "blank",
      "open",
      "scenario",
      "matching",
    ],
  ],
  ["focus", "Topic focus within this part"],
  ["minutes", "Time target in minutes · zero for untimed", "number"],
];
function score(v: number | null) {
  return v == null ? "Insufficient evidence" : v + "%";
}
function Earned({ id }: { id: string }) {
  const { data, message } = useData<{ points: number }>(
    "insights?view=reward&attempt=" + id,
  );
  if (!data) return <>{message || "Checking rewards…"}</>;
  const points = data.points;
  return (
    <a href="#Achievements">
      {points} XP earned · View daily limits and rewards →
    </a>
  );
}
function Timer({ start, minutes }: { start: string; minutes: number }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const remaining = minutes * 60 - Math.floor((now - Date.parse(start)) / 1000);
  return (
    <span className="chip">
      {remaining > 0
        ? Math.floor(remaining / 60) +
          ":" +
          String(remaining % 60).padStart(2, "0") +
          " remaining"
        : "Time target reached · finish at your pace"}
    </span>
  );
}
export function Revision({ page }: { page: string }) {
  const prefs = useContext(Experience);
  const query = new URLSearchParams(location.hash.split("?")[1]);
  const view =
    page === "Revision"
      ? "review"
      : page === "Saved Questions"
        ? "saved"
        : "quiz";
  const offset = Number(query.get("offset"));
  const args = new URLSearchParams({
    view,
    attempt: query.get("attempt") ?? "",
    offset: String(Number.isSafeInteger(offset) && offset > 0 ? offset : 0),
  });
  const { data, message, submit, refresh } = useData<Data>(
    "revision/history?" + args,
  );
  const [review, read] = useState(
      () => new URLSearchParams(location.hash.split("?")[1]).get("part") ?? "",
    ),
    [inspect, show] = useState(""),
    [included, include] = useState<string[]>([]),
    [filter, search] = useState(""),
    [selected, choose] = useState<string[]>([]);
  useEffect(() => {
    if (data?.jobs.some((j) => ["running", "queued"].includes(j.state))) {
      const t = setTimeout(refresh, 3000);
      return () => clearTimeout(t);
    }
  }, [data]);
  useEffect(() => {
    if (review && data && page === "Revision")
      document
        .getElementById("part-" + review)
        ?.scrollIntoView({ block: "start" });
  }, [review, !!data, page]);
  if (!data) return <>{message}Loading revision history…</>;
  const { parts, summaries, jobs, attempts } = data;
  const topic = (id: string) => {
    const p = parts.find(
      (p) => p.id === summaries.find((s) => s.id === id)?.part_id,
    );
    return p ? p.subject + " · " + p.title : "Archived material";
  };
  const generation = (s: Row, k: string, label: string, a?: Row) => (
    <Form
      button={label}
      primary
      fields={fields}
      initial={{
        difficulty: String(prefs.quizDifficulty ?? "Adaptive"),
        type: "mixed",
        count: Number(prefs.quizCount ?? 5),
        minutes: Math.min(180, Number(prefs.studyMinutes ?? 0)),
      }}
      submit={async (v) => {
        const ok = await submit({
          kind: k,
          summary: s.id,
          ...(k === "combined" ? { additional: included.slice(1) } : {}),
          ...v,
          ...(a ? refOf(a) : {}),
        });
        if (ok) {
          show("");
          location.hash = a ? "Quizzes?attempt=" + a.id : "Quizzes";
        }
        return ok;
      }}
    />
  );
  const attempt = attempts[0];
  const questions: Row[] = attempt?.items || [];
  const item =
    questions.find((i) => i.id === inspect) ??
    questions.find((i) => !i.answered) ??
    questions.at(-1);
  const practice = async (ids: string[]) => {
    if (await submit({ kind: "practice", questions: ids })) {
      show("");
      location.hash = "Quizzes";
    }
  };
  function bookmark(q: Row) {
    return (
      <button
        onClick={() =>
          submit({ kind: "bookmark", ...refOf(q), saved: !q.saved })
        }
      >
        {q.saved ? "Remove bookmark" : "Save question"}
      </button>
    );
  }
  function answered(i: Row) {
    const q = i.question;
    return (
      <section className="stack">
        <h3>
          {q.disputed
            ? "Under review"
            : i.points === 100
              ? "Correct"
              : i.points == null
                ? "Awaiting grading"
                : i.points + " / 100"}
        </h3>
        <p>Your answer · {i.response.join(", ")}</p>
        {i.assistance && <small>Self-reported · {i.assistance}</small>}
        <SourceReview id={q.summary_id} />
        <b>Answer · {q.solution.join(", ")}</b>
        {q.options?.map((s: string, n: number) => (
          <p key={s} className="line">
            {s}
            {q.kind === "matching"
              ? " → " + q.solution[n]
              : q.solution.includes(s)
                ? " · Correct"
                : ""}
            {i.response.includes(s) ? " · Selected" : ""}
          </p>
        ))}
        <Rich text={q.explanation} />
        <Discuss
          key={q.id}
          excerpt={[
            q.prompt,
            "My response · " + i.response.join(", "),
            q.explanation,
            q.detail,
          ]
            .filter(Boolean)
            .join("\n")}
        />
        {i.grades.map((g: Row) => (
          <p key={g.id}>
            {g.origin} · {g.points}/100 {g.origin !== "Exact v1" && g.reason}
          </p>
        ))}
        <div className="row">
          {i.grades.length === 0 && (
            <button onClick={() => submit({ kind: "grade", ...refOf(i) })}>
              Request grading
            </button>
          )}
          {q.detail ? (
            <details open>
              <summary>More Explanation</summary>
              <Rich text={q.detail} />
            </details>
          ) : (
            <button onClick={() => submit({ kind: "explain", ...refOf(i) })}>
              More Explanation
            </button>
          )}
          <Form
            button={
              q.disputed ? "Resolve and reassess" : "Report Incorrect Question"
            }
            fields={
              q.disputed
                ? [
                    ["points", "Points out of 100", "number!"],
                    ["reason", "Reason", "textarea!"],
                  ]
                : [["reason", "Reason", "textarea!"]]
            }
            submit={(d) =>
              submit({
                ...d,
                kind: q.disputed ? "resolve" : "dispute",
                ...refOf(i),
              })
            }
          />
        </div>
      </section>
    );
  }
  function quiz(i: Row) {
    const q = i.question,
      index = questions.indexOf(i),
      next = questions[index + 1];
    return (
      <section className="panel stack" key={i.id}>
        <small>
          {topic(q.summary_id)} · Question {index + 1} of {questions.length} ·
          Round {i.batch} · {q.difficulty}
        </small>
        <progress
          value={questions.filter((x) => x.answered).length}
          max={questions.length}
        />
        {!!attempt.minutes && !attempt.finished && (
          <Timer
            minutes={attempt.minutes}
            start={
              questions.find((x) => x.batch === questions.at(-1)?.batch)
                ?.created
            }
          />
        )}
        <h2>{q.prompt}</h2>
        {bookmark(q)}
        {i.answered ? (
          <>
            {answered(i)}
            {next && (
              <button className="primary" onClick={() => show(next.id)}>
                Next question
              </button>
            )}
          </>
        ) : (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const response = form.getAll("response");
              const assistance = form.get("assistance");
              if (
                await submit({
                  kind: "answer",
                  assistance,
                  response,
                  ...refOf(i),
                })
              )
                show(i.id);
            }}
          >
            {q.kind === "matching" ? (
              q.options.map((name: string) => (
                <label key={name}>
                  {name}
                  <select required name="response">
                    <option value="">Match with…</option>
                    {q.choices.map((x: string) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              ))
            ) : q.options.length ? (
              q.options.map((s: string) => (
                <label className="line" key={s}>
                  <input
                    style={{ width: "auto" }}
                    type={q.kind === "multi" ? "checkbox" : "radio"}
                    name="response"
                    value={s}
                  />
                  {s}
                </label>
              ))
            ) : (
              <textarea aria-label="Answer" name="response" required />
            )}
            <label>
              Help used (optional)
              <select name="assistance" defaultValue="">
                <option value="">Unreported</option>
                <option>Independent</option>
                <option>Hints</option>
                <option>Guided</option>
              </select>
            </label>
            <button className="primary">Submit answer</button>
          </form>
        )}
      </section>
    );
  }
  const saved = data.saved ?? [];
  return (
    <div className="stack">
      <header>
        <div>
          <small>LEARNING STUDIO</small>
          <h1>{page}</h1>
        </div>
        <button onClick={refresh}>Refresh</button>
      </header>
      {message}
      <Jobs jobs={jobs} refresh={refresh} />
      {page === "Revision" ? (
        <>
          <p>
            Choose a part to review. For a delayed recall check, start before
            reopening the summary.
          </p>
          {parts.length > 1 && (
            <details className="panel">
              <summary>Combined revision</summary>
              <p>
                Choose two to five parts you have reviewed. This request
                includes only the selected summary versions and their sources.
                Scores contribute to each part separately.
              </p>
              {parts.map((p) => {
                const s = summaries.find((s) => s.part_id === p.id);
                return (
                  s && (
                    <label key={s.id} className="line">
                      <input
                        style={{ width: "auto" }}
                        type="checkbox"
                        checked={included.includes(s.id)}
                        onChange={(e) =>
                          include(
                            e.target.checked
                              ? [...included, s.id]
                              : included.filter((id) => id !== s.id),
                          )
                        }
                      />
                      {p.subject} · {p.title}
                    </label>
                  )
                );
              })}
              {included.length >= 2 &&
                included.length <= 5 &&
                generation(
                  { id: included[0] } as Row,
                  "combined",
                  "Generate combined quiz",
                )}
            </details>
          )}
          {parts.map((p) => {
            const s = summaries.find((x) => x.part_id === p.id);
            return (
              <section key={p.id} id={"part-" + p.id} className="panel stack">
                <div className="row">
                  <h2>
                    {p.subject} · {p.title}
                  </h2>
                  <span className="chip">
                    {p.count} {p.count === 1 ? "session" : "sessions"}
                  </span>
                  {p.due && (
                    <span>Next · {new Date(p.due).toLocaleDateString()}</span>
                  )}
                </div>
                <p>
                  Mastery · {score(p.mastery)}　 Retention ·{" "}
                  {score(p.retention)}
                </p>
                <details>
                  <summary>
                    {p.signals.band} · How mastery is calculated
                  </summary>
                  <p>
                    Rolling v1 averages the latest {p.signals.window} completed,
                    graded assessments of this part. Practice and disputed
                    answers are excluded. Retention uses delayed recall only.
                  </p>
                  <p>
                    {p.signals.consistent} of {p.signals.observed} recent scores
                    reached 80%. {p.signals.missed_sessions} sessions with
                    missed or partial answers overall.
                  </p>
                  <p>
                    Difficulty and help provide context without changing your
                    grades.
                  </p>
                  {[p.signals.levels, p.signals.assistance].map((counts, n) => (
                    <p key={n}>
                      {Object.entries(counts)
                        .map(([label, count]) => label + " · " + count)
                        .join(" / ")}
                    </p>
                  ))}
                </details>
                {!s ? (
                  <a href="#Subjects">Write or generate a summary first</a>
                ) : review === p.id ? (
                  <>
                    <Version id={s.id} />
                    {generation(s, "quiz", "Finish review and generate quiz")}
                    <Form
                      button="Write a practice question"
                      fields={[
                        ["prompt", "Question", "textarea!"],
                        [
                          "alternatives",
                          "Options · one per line, leave empty for text",
                          "textarea",
                        ],
                        ["answer", "Accepted answer", "text!"],
                        ["explanation", "Explanation", "textarea!"],
                      ]}
                      submit={async (values) => {
                        const ok = await submit({
                          kind: "author",
                          summary: s.id,
                          ...values,
                        });
                        if (ok) {
                          show("");
                          location.hash = "Quizzes";
                        }
                        return ok;
                      }}
                    >
                      <p>
                        Author a local exercise without a provider. Practice is
                        excluded from mastery and assessment XP.
                      </p>
                    </Form>
                  </>
                ) : (
                  <div className="row">
                    <button onClick={() => read(p.id)}>Review summary</button>
                    {p.recall_after &&
                      (Date.parse(p.recall_after) <= Date.now() ? (
                        generation(s, "recall", "Recall check")
                      ) : (
                        <small>
                          Recall available{" "}
                          {new Date(p.recall_after).toLocaleString()}
                        </small>
                      ))}
                  </div>
                )}
              </section>
            );
          })}
          {!parts.length && <a href="#Subjects">Add a subject first →</a>}
        </>
      ) : page === "Saved Questions" ? (
        <>
          <input
            type="search"
            placeholder="Filter by question, collection, notes or difficulty"
            value={filter}
            onChange={(e) => search(e.target.value)}
          />
          {selected.length > 0 && (
            <button onClick={() => practice(selected)}>
              Practice selected ({selected.length})
            </button>
          )}
          {saved.map((i) => {
            const q = i.question;
            if (
              ![
                topic(q.summary_id),
                q.prompt,
                q.note,
                q.collection,
                q.difficulty,
              ]
                .join(" ")
                .toLowerCase()
                .includes(filter.toLowerCase())
            )
              return null;
            return (
              <section className="panel stack" key={q.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={selected.includes(q.id)}
                    onChange={(e) =>
                      choose(
                        e.target.checked
                          ? [...selected, q.id]
                          : selected.filter((x) => x !== q.id),
                      )
                    }
                  />{" "}
                  {q.prompt}
                </label>
                <p>
                  Created {q.created.slice(0, 10)} · {topic(q.summary_id)} ·{" "}
                  {q.difficulty} · Saved {q.bookmarked?.slice(0, 10)} ·{" "}
                  {q.collection} {q.note}
                </p>
                <div className="row">
                  {bookmark(q)}
                  <Form
                    button="Organize"
                    fields={[note, ["collection", "Collection"]]}
                    initial={q}
                    submit={(v) =>
                      submit({
                        ...v,
                        kind: "bookmark",
                        ...refOf(q),
                        saved: true,
                      })
                    }
                  />
                </div>
                {answered(i)}
              </section>
            );
          })}
          {!saved.length && (
            <p>Bookmark a question and answer it to review it here.</p>
          )}
        </>
      ) : !item ? (
        <a href="#Revision">Start with a review →</a>
      ) : (
        <div className="split">
          <div className="stack">
            {quiz(item)}
            {attempt.finished && (
              <section className="panel stack">
                <h2>Results · {score(attempt.score)}</h2>
                {attempt.mastery != null && (
                  <p>
                    Mastery · {score(attempt.mastery)}{" "}
                    {attempt.prior_mastery != null
                      ? " · previously " + score(attempt.prior_mastery)
                      : " · first evidence"}
                  </p>
                )}
                {prefs.rewards !== false &&
                  (attempt.mode === "practice" ? (
                    <p>Practice · No XP or mastery change</p>
                  ) : (
                    <Earned
                      id={attempt.id}
                      key={
                        attempt.id + questions.map((i) => i.points).join(",")
                      }
                    />
                  ))}
                {questions.some((i) => i.points != null && i.points < 100) && (
                  <div className="stack">
                    <h3>Recommended revision</h3>
                    <p>
                      Review these missed or partially correct answers before
                      your next session.
                    </p>
                    {questions
                      .filter((i) => i.points != null && i.points < 100)
                      .map((i) => (
                        <button key={i.id} onClick={() => show(i.id)}>
                          {topic(i.question.summary_id)} · {i.question.prompt} ·{" "}
                          {i.points}%
                        </button>
                      ))}
                  </div>
                )}
                {attempt.rounds.map((r: Row) => {
                  return (
                    <p key={r.number}>
                      Round {r.number} · {r.date && r.date + " · "}
                      {r.seconds}s{" "}
                      {r.minutes > 0 ? "of " + r.minutes + " min" : ""} ·
                      Current {score(r.current)}
                      {r.submitted && (
                        <>
                          <br />
                          At submission · {score(r.submitted.score)} ·{" "}
                          {r.submitted.graded} of {r.submitted.total} graded ·{" "}
                          {r.submitted.zone} · {r.submitted.boundary} reset ·
                          mastery window {r.submitted.window}
                        </>
                      )}
                    </p>
                  );
                })}
                {data.previous != null && (
                  <p>
                    Previous · {score(data.previous)}
                    {attempt.score != null &&
                      " · Change " +
                        (attempt.score - data.previous) +
                        " points"}
                  </p>
                )}
                <div className="row">
                  <a href="#Revision">Finish session</a>
                  <a href="#Saved%20Questions">Practice saved questions</a>
                </div>
                <p>
                  {questions.filter((i) => i.points === 100).length} correct ·{" "}
                  {questions.filter((i) => i.points === null).length} ungraded
                  or disputed · {questions.length} total
                </p>
                <div className="row">
                  {questions.map((i, index) => (
                    <button key={i.id} onClick={() => show(i.id)}>
                      {index + 1} · {i.points ?? "—"}
                    </button>
                  ))}
                </div>
                {attempt.mode !== "practice" &&
                  generation(
                    { id: attempt.summary_id } as Row,
                    "more",
                    "Generate More Questions",
                    attempt,
                  )}
                {questions.some((i) => i.points != null && i.points < 100) && (
                  <button
                    onClick={() =>
                      practice(
                        questions
                          .filter((i) => i.points != null && i.points < 100)
                          .map((i) => i.question.id),
                      )
                    }
                  >
                    Retry incorrect questions
                  </button>
                )}
                {attempt.feedback ? (
                  <article>
                    <Rich text={attempt.feedback} />
                  </article>
                ) : (
                  <button
                    onClick={() =>
                      submit({ kind: "analysis", attempt: attempt.id })
                    }
                  >
                    Analyze performance
                  </button>
                )}
              </section>
            )}
          </div>
          <section className="panel stack">
            <h2>Quiz history</h2>
            <div className="row">
              {data.offset > 0 && (
                <a href={"#Quizzes?offset=" + Math.max(0, data.offset - 25)}>
                  Newer
                </a>
              )}
              <small>Page {Math.floor(data.offset / 25) + 1}</small>
              {data.more && (
                <a href={"#Quizzes?offset=" + (data.offset + 25)}>Older</a>
              )}
            </div>
            {data.index.map((a) => (
              <button
                key={a.id}
                onClick={() => {
                  location.hash =
                    "Quizzes?attempt=" + a.id + "&offset=" + data.offset;
                  show("");
                }}
              >
                {a.mode} · {new Date(a.created).toLocaleDateString()} ·{" "}
                {a.finished ? score(a.score) : "Resume"}
              </button>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
