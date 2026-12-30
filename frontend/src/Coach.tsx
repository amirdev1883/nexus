import { Discuss } from "./Discuss";
import { Visual } from "./Experience";
import { Rich } from "./Markdown";
import { useState, useEffect } from "react";
import { Form, type Row, useData, refOf } from "./ui";
import { Jobs } from "./Library";
import { Send } from "lucide-react";
export function Coach() {
  const { data, submit, message, refresh } = useData<{
    threads: Row[];
    messages: Row[];
    reports: Row[];
    proposals: Row[];
    memory: Row[];
    jobs: Row[];
    usage: { tokens: number; micros: number };
  }>("coaching/workspace");
  const [thread, pick] = useState(""),
    [text, set] = useState(""),
    [tab, show] = useState("Conversation");
  useEffect(() => {
    if (data?.jobs.some((j) => j.state === "queued" || j.state === "running")) {
      const id = setTimeout(refresh, 900);
      return () => clearTimeout(id);
    }
  }, [data]);
  if (!data) return <>{message}Loading…</>;
  const current = thread || data.threads[0]?.id;
  const memory = (m?: Row) => (
    <Form
      button={m ? "Edit" : "Add memory"}
      fields={[["text", "Remember", "textarea!"]]}
      initial={m}
      submit={(d) => submit({ kind: "memory", ...(m && refOf(m)), ...d })}
    />
  );
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>PERSONAL COACH</small>
          <h1>AI Mentor</h1>
        </div>
        <span className="chip">
          {data.usage.tokens || 0} tokens · $
          {((data.usage.micros || 0) / 1000000).toFixed(5)} estimated / reserved
        </span>
      </header>
      <div className="row">
        {["Conversation", "Memory", "Reports"].map((x) => (
          <button
            key={x}
            className={x === tab ? "primary" : ""}
            onClick={() => show(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <div role="status" className="mentorState">
        {data.jobs[0] &&
          (data.jobs[0].state === "complete"
            ? "Latest " + data.jobs[0].kind + " complete"
            : data.jobs[0].kind +
              " · " +
              data.jobs[0].state +
              " " +
              data.jobs[0].error)}
      </div>
      {tab === "Conversation" ? (
        <div className="split">
          <section className="panel stack">
            <Visual active={data.jobs.some((j) => j.state === "running")} />
            <h2>Study conversation</h2>
            <p>
              Only send information you want the configured provider to process.
              Control access to memory and plans in Settings.
            </p>
            {data.messages
              .filter((m) => m.thread_id === current)
              .map((m) => (
                <section key={m.id}>
                  <small>
                    {m.role} {m.partial ? " · partial" : ""}
                  </small>
                  <Rich text={m.text} />
                </section>
              ))}
            <label>
              Attach local text to draft · review before sending
              <input
                type="file"
                accept=".txt,.md,.vtt,.csv"
                onChange={async (e) => {
                  const input = e.currentTarget;
                  const file = input.files?.[0];
                  if (!file) return;
                  if (file.size > 6000) {
                    input.setCustomValidity("Select up to 6 KB of plain text.");
                    input.reportValidity();
                    input.value = "";
                    return;
                  }
                  input.setCustomValidity("");
                  const content = await file.text();
                  set((old) => old + "\n" + content);
                  input.value = "";
                }}
              />
            </label>
            <textarea
              aria-label="Message"
              value={text}
              onChange={(e) => set(e.target.value)}
              placeholder="What would you like to understand?"
            />
            {text.length > 6000 && (
              <p role="alert">
                Trim your draft to 6,000 characters before sending.
              </p>
            )}
            <button
              className="primary"
              disabled={!text.trim() || text.length > 6000}
              onClick={async () => {
                if (
                  await submit({
                    kind: "ask",
                    text,
                    thread: current === "new" ? null : current,
                  })
                ) {
                  set("");
                  if (current === "new") pick("");
                }
              }}
            >
              <Send />
              Send message
            </button>
          </section>
          <section className="panel stack">
            <h2>Conversations</h2>
            <button onClick={() => pick("new")}>New conversation</button>
            {data.threads.map((t) => (
              <button key={t.id} onClick={() => pick(t.id)}>
                {t.title}
              </button>
            ))}
          </section>
        </div>
      ) : tab === "Memory" ? (
        <section className="panel stack">
          <p>
            Removing memory clears its text for future context. Earlier messages
            and backup copies may retain it.
          </p>
          {memory()}
          {data.memory.map((m) => (
            <div key={m.id} className="line">
              {m.text}
              {memory(m)}
              <button
                onClick={() => {
                  if (confirm("Remove this memory from future context?"))
                    submit({ kind: "forget", ...refOf(m) });
                }}
              >
                Forget
              </button>
            </div>
          ))}
        </section>
      ) : (
        <>
          {!data.reports.length && (
            <p>Reports appear after the first completed personal day.</p>
          )}
          {data.reports.map((r) => (
            <details key={r.id} className="panel">
              <summary>
                {r.period} · {r.start} — {r.end}
              </summary>
              <p>
                Measured {new Date(r.created).toLocaleString()} · Current
                context is recorded when the report runs.
              </p>
              <div className="grid">
                {Object.entries(r.metrics).map(([label, v]) => (
                  <p key={label}>
                    {label} · {String(v ?? "No evidence")}
                  </p>
                ))}
              </div>
              {r.interpretation ? (
                <article>
                  AI interpretation
                  <Rich text={r.interpretation} />
                </article>
              ) : (
                <button onClick={() => submit({ kind: "coach", report: r.id })}>
                  Request AI interpretation
                </button>
              )}
              {data.proposals
                .filter((p) => p.report_id === r.id)
                .map((p) => (
                  <div key={p.id} className="line">
                    <Discuss excerpt={p.title} />
                    {p.title} · {p.done ? "Completed" : p.decision}
                    {p.done && (
                      <details>
                        <summary>Outcome around {p.completed_on}</summary>
                        {p.change ? (
                          <>
                            <p>
                              Seven days before and after completion ·{" "}
                              {p.change.before.minutes} →{" "}
                              {p.change.after.minutes} logged minutes.
                            </p>
                            {[p.change.before, p.change.after].map((w, i) => (
                              <p key={i}>
                                {i ? "After" : "Before"} ·{" "}
                                {w.quiz == null
                                  ? "No graded quizzes"
                                  : w.quiz +
                                    "% mean daily score across " +
                                    w.assessed_days +
                                    " assessed days"}
                              </p>
                            ))}
                            <p>
                              Other changes and differences in assessment
                              difficulty can affect these figures.
                            </p>
                          </>
                        ) : (
                          <p>
                            Requires seven daily reports on each side of
                            completion.
                          </p>
                        )}
                      </details>
                    )}
                    {!p.task_id && (
                      <>
                        <Form
                          button="Accept for today"
                          initial={p}
                          fields={[["title", "Optional task", "text!"]]}
                          submit={(v) =>
                            submit({
                              kind: "decision",
                              decision: "Accept",
                              ...refOf(p),
                              ...v,
                            })
                          }
                        />
                        {["Reject", "Postpone"].map((choice) => (
                          <button
                            key={choice}
                            onClick={() =>
                              submit({
                                kind: "decision",
                                decision: choice,
                                ...refOf(p),
                              })
                            }
                          >
                            {choice}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                ))}
            </details>
          ))}
        </>
      )}
      <Jobs jobs={data.jobs} refresh={refresh} />
    </div>
  );
}
