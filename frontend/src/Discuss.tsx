import { lazy, Suspense, useEffect, useState } from "react";
import { api } from "./api";
import type { Row } from "./ui";
const Rich = lazy(() =>
  import("./Markdown").then((m) => ({ default: m.Rich })),
);

export function Discuss({ excerpt }: { excerpt: string }) {
  const [open, show] = useState(false);
  return (
    <div>
      {!open ? (
        <button onClick={() => show(true)}>Discuss with mentor</button>
      ) : (
        <section className="panel stack">
          <button className="push" onClick={() => show(false)}>
            Close discussion
          </button>
          <Conversation excerpt={excerpt} />
        </section>
      )}
    </div>
  );
}
function Conversation({ excerpt }: { excerpt: string }) {
  const [context, change] = useState(excerpt.slice(0, 3500)),
    [text, set] = useState(""),
    [issue, error] = useState(""),
    [thread, select] = useState(""),
    [job, track] = useState(""),
    [messages, update] = useState<Row[]>([]),
    [busy, wait] = useState(false);
  useEffect(() => {
    if (!thread || !job) return;
    let done = false;
    let id: number;
    const poll = async () => {
      try {
        const data = await api<{ messages: Row[]; jobs: Row[] }>(
          "coaching/workspace",
        );
        if (done) return;
        update(data.messages.filter((m) => m.thread_id === thread));
        const state = data.jobs.find((j) => j.id === job);
        if (state && ["queued", "running"].includes(state.state)) {
          id = window.setTimeout(poll, 1200);
          return;
        }
        error(state?.error ?? "");
      } catch (e) {
        if (!done) error((e as Error).message);
      }
      if (!done) wait(false);
    };
    void poll();
    return () => {
      done = true;
      window.clearTimeout(id);
    };
  }, [thread, job]);
  return (
    <>
      <h3>Ask the mentor</h3>
      <p>
        Review the excerpt before sending. This conversation is saved in AI
        Mentor. Your sharing settings apply.
      </p>
      {!thread && (
        <label>
          Included excerpt
          <textarea
            value={context}
            onChange={(e) => change(e.target.value)}
            maxLength={3500}
          />
        </label>
      )}
      {messages.map((m) => (
        <div key={m.id}>
          <small>{m.role}</small>
          <Suspense fallback={<p>{m.text}</p>}>
            <Rich text={m.text} />
          </Suspense>
        </div>
      ))}
      <label>
        Follow-up question
        <textarea
          maxLength={2300}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {issue && <p role="alert">{issue}</p>}
      <button
        disabled={busy || !text.trim()}
        onClick={async () => {
          wait(true);
          error("");
          try {
            const r = await api<{ id: string; thread: string }>(
              "coaching/change",
              {
                kind: "ask",
                thread,
                text:
                  text + (thread || !context ? "" : "\n\nExcerpt\n" + context),
              },
            );
            select(r.thread);
            track(r.id);
            set("");
          } catch (e) {
            error((e as Error).message);
            wait(false);
          }
        }}
      >
        {busy ? "Waiting for response…" : "Send to mentor"}
      </button>
    </>
  );
}
