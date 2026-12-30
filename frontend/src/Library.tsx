import { Discuss } from "./Discuss";
import { Rich } from "./Markdown";
import { useState, useEffect } from "react";
import {
  type Row,
  selectedRecord,
  useRecordFocus,
  useData,
  Form,
  title,
  note,
  refOf,
  type Field,
} from "./ui";
import { api } from "./api";
import { ArrowRight } from "lucide-react";
export interface LibraryData {
  subjects: Row[];
  parts: Row[];
  sources: Row[];
  summaries: Row[];
  jobs: Row[];
}
export function Summary({ row }: { row: Row }) {
  return (
    <>
      <small>
        {row.origin} · {new Date(row.created).toLocaleString()}
      </small>
      <Rich text={row.text} />
      {row.references?.length > 0 && (
        <div className="stack">
          <h3>Original materials</h3>
          {row.references.map((s: Row) => (
            <Expand key={s.id} label={"Material " + s.number + " · " + s.title}>
              <Original id={s.id} />
            </Expand>
          ))}
        </div>
      )}
      <Discuss key={row.id} excerpt={row.text} />
      {row.diagram.length > 0 && (
        <figure className="flow">
          <figcaption>Concept flow</figcaption>
          <ol>
            {row.diagram.map((text: string, i: number) => {
              const nodes = text.split(/\s+(?:->|→)\s+/);
              return (
                <li key={i}>
                  {nodes.map((node, j) => (
                    <span key={j}>
                      {j > 0 && <ArrowRight aria-label="leads to" />}
                      <b>{node}</b>
                    </span>
                  ))}
                </li>
              );
            })}
          </ol>
        </figure>
      )}
    </>
  );
}
function ReadVersion({
  id,
  edit,
}: {
  id: string;
  edit?: (value: Row) => React.ReactNode;
}) {
  const { data, message } = useData<Row>("knowledge/summaries/" + id);
  if (!data) return <>{message}Loading summary…</>;
  return (
    <div className="stack">
      {message}
      <Summary row={data} />
      {edit?.(data)}
    </div>
  );
}
export function Version({ id }: { id: string }) {
  return <ReadVersion key={id} id={id} />;
}
function Original({ id }: { id: string }) {
  const { data, message } = useData<Row>("knowledge/sources/" + id);
  const link = data?.text?.match(/^Source · (https:\/\/[^\s]+)$/m)?.[1];
  return (
    <>
      {message}
      <article>{data?.text ?? "Loading material…"}</article>
      {link && (
        <a href={link} target="_blank" rel="noreferrer">
          Open source · {link}
        </a>
      )}
    </>
  );
}
function Expand({
  label,
  children,
  initial = false,
}: {
  label: string;
  children: React.ReactNode;
  initial?: boolean;
}) {
  const [open, set] = useState(initial);
  return (
    <details
      className={initial || label.startsWith("Summary v") ? "panel" : undefined}
      open={open}
      onToggle={(e) => set(e.currentTarget.open)}
    >
      <summary>{label}</summary>
      {open && children}
    </details>
  );
}
export function Jobs({
  jobs,
  refresh,
}: {
  jobs: Row[];
  refresh?: () => Promise<boolean>;
}) {
  const [waiting, set] = useState(false),
    [error, fail] = useState("");
  async function retry(job: Row) {
    set(true);
    fail("");
    try {
      await api("knowledge/change", { kind: "retry", id: job.id });
      await refresh?.();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      set(false);
    }
  }
  return (
    <details open={jobs[0]?.state === "failed"}>
      <summary>AI activity · {jobs[0]?.state || "No requests"}</summary>
      {error && <p role="alert">{error}</p>}
      {jobs.map((j) => (
        <div className="line" key={j.id}>
          {j.kind} · {j.state} {j.error} {j.model} · {j.tokens} tokens · $
          {(j.micros / 1000000).toFixed(5)}
          {j.state === "running" && j.progress != null && (
            <progress
              aria-label="Processing sections"
              max={100}
              value={j.progress}
            />
          )}
          {refresh &&
            j.state === "failed" &&
            !j.tokens &&
            !j.micros &&
            !j.model &&
            ["summary", "grade", "explanation", "coach"].includes(j.kind) && (
              <button disabled={waiting} onClick={() => retry(j)}>
                Retry {j.kind} · may incur cost
              </button>
            )}
        </div>
      ))}
    </details>
  );
}
export function Library() {
  const { data, submit, refresh, message } = useData<LibraryData>(
    "knowledge/library?view=outline",
  );
  useRecordFocus(!!data);
  const [pid, select] = useState(selectedRecord),
    [q, search] = useState(""),
    [archived, toggle] = useState(!!selectedRecord());
  useEffect(() => {
    if (data?.jobs.some((j) => ["running", "queued"].includes(j.state))) {
      const id = setTimeout(refresh, 3000);
      return () => clearTimeout(id);
    }
  }, [data]);
  if (!data) return <>{message}Loading library…</>;
  const { subjects, parts, sources, summaries, jobs } = data;
  const visibleParts = parts.filter((p) => {
    const s = subjects.find((x) => x.id === p.subject_id);
    return (
      s &&
      (archived || (!p.archived && !s.archived)) &&
      [p.title, s.title, p.note, s.note]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase())
    );
  });
  const part = visibleParts.find((x) => x.id === pid) ?? visibleParts[0];
  const locked =
    part?.archived || subjects.find((s) => s.id === part?.subject_id)?.archived;
  const versions = summaries.filter((s) => s.part_id === part?.id);
  function author(version?: Row) {
    if (!part) return null;
    return (
      <Form
        button={version ? "Edit summary" : "Write summary"}
        fields={[
          ["text", "Summary", "textarea!"],
          [
            "diagram",
            "Diagram · one step or condition -> result per line",
            "textarea",
          ],
        ]}
        initial={{ text: version?.text, diagram: version?.diagram.join("\n") }}
        submit={(v) =>
          submit({ kind: "edit", part: part.id, base: version?.id, ...v })
        }
      />
    );
  }
  function edit(kind: string, item?: Row, subject?: string) {
    const fields: Field[] = [title, note, ["position", "Order", "number!"]];
    if (kind === "subject")
      fields.push(["color", "Color", "color"], ["icon", "Symbol or emoji"]);
    if (item) fields.push(["archived", "Archive", "checkbox"]);
    return (
      <Form
        primary={!item}
        button={item ? "Edit " + kind : "Add " + kind}
        initial={item || { position: 1, color: "#608cff" }}
        fields={fields}
        submit={(v) =>
          submit({ kind, subject, ...(item && refOf(item)), ...v })
        }
      />
    );
  }
  return (
    <div className="stack">
      {message}
      <header>
        <div>
          <small>KNOWLEDGE LIBRARY</small>
          <h1>Subjects</h1>
        </div>
        {edit("subject")}
      </header>
      <div
        className="grid"
        style={{ gridTemplateColumns: "minmax(230px,1fr) 2fr" }}
      >
        <section className="panel stack">
          <input
            placeholder="Find subjects or parts"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={archived}
              onChange={() => toggle(!archived)}
            />{" "}
            Include archived
          </label>
          {subjects
            .filter((s) => archived || !s.archived)
            .map((s) => (
              <section className="stack" id={"record-" + s.id} key={s.id}>
                <h2
                  style={{
                    borderLeft: "4px solid " + s.color,
                    paddingLeft: 10,
                  }}
                >
                  {s.icon} {s.title}
                  {s.archived && " · Archived"}
                </h2>
                <p>{s.note}</p>
                {visibleParts
                  .filter((p) => p.subject_id === s.id)
                  .map((p) => (
                    <button
                      key={p.id}
                      id={"record-" + p.id}
                      className={p === part ? "primary" : ""}
                      onClick={() => select(p.id)}
                    >
                      {p.title}
                      {p.archived && " · Archived"}
                    </button>
                  ))}
                <div className="row">
                  {!s.archived && edit("part", undefined, s.id)}
                  {edit("subject", s)}
                </div>
              </section>
            ))}
        </section>
        <section className="stack">
          {part ? (
            <>
              <div className="panel stack" key={part.id}>
                <div className="row">
                  <h2>{part.title}</h2>
                  {edit("part", part)}
                </div>
                <p>{part.note}</p>
                {locked ? (
                  <p>
                    Archived. Restore the subject and part before adding
                    materials or versions.
                  </p>
                ) : (
                  <div className="row">
                    <Form
                      primary
                      button="Add material"
                      fields={[
                        title,
                        ["text", "Text or transcript", "textarea"],
                        ["reference", "Optional HTTPS source", "url"],
                        ["file", "Optional original", "file"],
                      ]}
                      submit={async (d) => {
                        const { file, ...values } = d as {
                          file: File;
                          text: string;
                          title: string;
                        };
                        let upload;
                        if (file?.size) {
                          const fd = new FormData();
                          fd.append("file", file);
                          upload = (await api<Row>("uploads", fd)).id;
                        }
                        return submit({
                          kind: "source",
                          part: part.id,
                          upload,
                          ...values,
                        });
                      }}
                    />
                    <button
                      onClick={() => submit({ kind: "summary", part: part.id })}
                    >
                      Generate AI summary
                    </button>
                    <Form
                      button="Refine with AI"
                      fields={[
                        [
                          "focus",
                          "Section to expand, simplify or illustrate with examples",
                          "textarea!",
                        ],
                      ]}
                      submit={(values) =>
                        submit({ kind: "summary", part: part.id, ...values })
                      }
                    >
                      <p>
                        Creates a new summary from this part’s readable
                        materials. All previous versions are kept.
                      </p>
                    </Form>
                    {!versions.length && author()}
                  </div>
                )}
                {sources
                  .filter((s) => s.part_id === part.id)
                  .map((s) => (
                    <Expand key={s.id} label={s.title + " · " + s.status}>
                      <Original id={s.id} />
                      {s.upload_id && (
                        <a href={"/api/v1/uploads/" + s.upload_id}>
                          Download original
                        </a>
                      )}
                      <small>{s.id}</small>
                    </Expand>
                  ))}
              </div>
              {versions.map((s, i) => (
                <Expand
                  key={s.id + String(i === 0)}
                  label={"Summary v" + (versions.length - i)}
                  initial={!i}
                >
                  <ReadVersion
                    id={s.id}
                    edit={!i && !locked ? author : undefined}
                  />
                </Expand>
              ))}
            </>
          ) : (
            <p className="panel">
              {q.trim()
                ? "No matching parts. Clear your search or include archived materials."
                : "Create a subject and add its first part to start collecting material."}
            </p>
          )}
          <Jobs jobs={jobs} refresh={refresh} />
        </section>
      </div>
    </div>
  );
}
