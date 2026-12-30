import { useState, useRef, useEffect, type ReactNode } from "react";
import { X, Plus, ArrowUpRight } from "lucide-react";
import { api } from "./api";
export interface Row {
  id: string;
  title: string;
  version: number;
  archived?: boolean;
  [field: string]: any;
}
export function selectedRecord() {
  return new URLSearchParams(location.hash.split("?")[1]).get("record") ?? "";
}
export function useRecordFocus(ready: boolean) {
  useEffect(() => {
    const record = selectedRecord();
    if (!ready || !record) return;
    const target = document.getElementById("record-" + record);
    if (!target) return;
    const group = target.closest("details");
    if (group) group.open = true;
    target.classList.add("located");
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
  }, [ready]);
}
export type Change = (d: object) => Promise<boolean>;
export function useData<T>(path: string) {
  const [data, set] = useState<T>(),
    [error, fail] = useState(""),
    [pending, wait] = useState(false);
  const lock = useRef(false);
  const request = useRef(0);
  async function refresh() {
    const ticket = ++request.current;
    try {
      const result = await api<T>(path);
      if (ticket !== request.current) return false;
      set(result);
      return true;
    } catch (e) {
      if (ticket === request.current) fail((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    void refresh();
    if (/^knowledge\/(sources|summaries)\//.test(path)) return;
    const sync = () => {
      if (
        !lock.current &&
        !document.hidden &&
        !document.querySelector("dialog[open]")
      )
        void refresh();
    };
    window.addEventListener("focus", sync);
    const t = setInterval(sync, 60000);
    return () => {
      ++request.current;
      clearInterval(t);
      window.removeEventListener("focus", sync);
    };
  }, [path]);
  async function submit(d: object, url = path.split("/")[0] + "/change") {
    if (lock.current) {
      fail("A change is still saving. Try again when it finishes.");
      return false;
    }
    lock.current = true;
    wait(true);
    fail("");
    try {
      await api(url, d);
      return await refresh();
    } catch (e) {
      await refresh();
      fail((e as Error).message);
      if (document.querySelector("dialog[open]")) throw e;
      return false;
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return {
    data,
    submit,
    refresh,
    message: (
      <>
        {error && (
          <button
            role="alert"
            onClick={() => {
              fail("");
              void refresh();
            }}
          >
            {error} · Refresh
          </button>
        )}
        {pending && (
          <div className="working" role="status">
            Saving…
          </div>
        )}
      </>
    ),
  };
}
export const refOf = (r: Row) => ({ id: r.id, version: r.version });
export type Field = [string, string, string?, (string | Row)[]?];
export function Form({
  button,
  fields,
  initial,
  submit,
  primary = false,
  children,
}: {
  button: string;
  fields: Field[];
  initial?: Partial<Row>;
  submit: Change;
  primary?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    opened = useRef(submit),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <>
      <button
        className={primary ? "primary" : ""}
        onClick={() => {
          setError("");
          // Keep the record version that the owner actually saw until the dialog closes.
          opened.current = submit;
          ref.current?.querySelector("form")?.reset();
          ref.current?.showModal();
        }}
      >
        {primary && <Plus />}
        {button}
      </button>
      <dialog ref={ref} aria-label={button}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const values: Record<string, unknown> = Object.fromEntries(
              new FormData(form),
            );
            fields.forEach(([key, , type]) => {
              if (type === "checkbox") values[key] = Boolean(values[key]);
              if (key === "minutes" && values[key] === "" && type === "number")
                values[key] = 0;
            });
            setBusy(true);
            try {
              if (await opened.current(values)) {
                form.reset();
                ref.current?.close();
              } else
                setError(
                  "Unable to save. Close to inspect the workspace message.",
                );
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="row">
            <h2>{button}</h2>
            <button
              className="push"
              type="button"
              aria-label="Close"
              onClick={() => ref.current?.close()}
            >
              <X />
            </button>
          </div>
          {children}
          {fields.map(([key, label, type = "text", choices]) => {
            const required = type.endsWith("!"),
              kind = type.replace("!", ""),
              settings = {
                name: key,
                required,
                defaultValue: initial?.[key] ?? "",
              };
            return (
              <label key={key}>
                {label}
                {required ? " *" : ""}
                {choices ? (
                  <select {...settings}>
                    <option value="">Choose…</option>
                    {choices.map((x) =>
                      typeof x === "string" ? (
                        <option key={x}>{x}</option>
                      ) : (
                        <option key={x.id} value={x.id}>
                          {x.title}
                        </option>
                      ),
                    )}
                  </select>
                ) : kind === "textarea" ? (
                  <textarea {...settings} />
                ) : kind === "checkbox" ? (
                  <input
                    name={key}
                    type="checkbox"
                    defaultChecked={!!initial?.[key]}
                  />
                ) : (
                  <input
                    {...settings}
                    type={kind}
                    min={kind === "number" ? 0 : undefined}
                  />
                )}
              </label>
            );
          })}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button disabled={busy} className="primary">
            {busy ? "Saving…" : "Save"}
          </button>
        </form>
      </dialog>
    </>
  );
}
export const title: Field = ["title", "Title", "text!"],
  note: Field = ["note", "Notes", "textarea"],
  minutes: Field = ["minutes", "Minutes", "number"];
export function Ring({
  value,
  label,
  color,
  detail,
}: {
  value: number | null;
  label: string;
  color: string;
  detail: string;
}) {
  return (
    <div
      className="panel ring"
      style={{ "--tone": color } as React.CSSProperties}
    >
      <ArrowUpRight className="drill" aria-hidden="true" />
      <svg
        width="126"
        height="126"
        viewBox="0 0 110 110"
        role="img"
        aria-label={
          label + " · " + (value == null ? "No measurement" : value + "%")
        }
      >
        <circle
          cx="55"
          cy="55"
          r="53"
          stroke={color}
          strokeWidth="2.4"
          opacity=".45"
          pathLength="120"
          strokeDasharray=".48 1.52"
          fill="none"
        />
        <circle
          cx="55"
          cy="55"
          r="37"
          fill="var(--surface)"
          fillOpacity=".55"
          stroke={color}
          strokeOpacity=".2"
          strokeWidth="1"
        />
        <circle
          cx="55"
          cy="55"
          r="46"
          fill="none"
          stroke="var(--line)"
          strokeWidth="8"
        />
        <circle
          className="arc"
          cx="55"
          cy="55"
          r="46"
          pathLength="100"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap={value ? "round" : "butt"}
          strokeDasharray={value ? value + " 100" : "0 100"}
          transform="rotate(-90 55 55)"
        />
        {!!value && (
          <circle
            className="tip"
            cx="55"
            cy="9"
            r="2.65"
            fill="white"
            style={{ transform: "rotate(" + value * 3.6 + "deg)" }}
          />
        )}
        <text
          x="55"
          y="61"
          textAnchor="middle"
          fontWeight="700"
          fontSize="21"
          fill="currentColor"
        >
          {value == null ? "—" : value + "%"}
        </text>
      </svg>
      <div>
        <small>
          {label === "Mastery"
            ? "Knowledge"
            : label === "Main goal"
              ? "Roadmap"
              : "Planner"}
        </small>
        <h3>{label}</h3>
        <p>{detail}</p>
      </div>
    </div>
  );
}
