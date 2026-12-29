import {
  Component,
  createContext,
  lazy,
  Suspense,
  useState,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { api, type Preferences } from "./api";
import type { Row } from "./ui";
export const Experience = createContext<Preferences>({});
const Scene = lazy(() => import("./Scene"));
class Fallback extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Visual({ steps, active }: { steps?: Row[]; active?: boolean }) {
  const p = useContext(Experience);
  const [visible, show] = useState(false);
  const [reduced, reduce] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(pref.matches || document.hidden);
    update();
    pref.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    const watcher = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    if (el.current) watcher.observe(el.current);
    return () => {
      watcher.disconnect();
      pref.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  if (!p.effects || p.motion) return null;
  return (
    <div ref={el} className="visual">
      {visible && !reduced && (
        <Fallback>
          <Suspense fallback={null}>
            <Scene steps={steps} active={active} />
          </Suspense>
        </Fallback>
      )}
    </div>
  );
}
export function beep() {
  if (!window.AudioContext) return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.frequency.value = 620;
  gain.gain.value = 0.035;
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);
  osc.onended = () => void ctx.close();
}
export function Palette({ pages }: { pages: string[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [term, search] = useState(""),
    [results, set] = useState<Row[]>([]);
  function open() {
    ref.current?.showModal();
    search("");
    set([]);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    }
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    let live = true;
    set([]);
    const t = setTimeout(async () => {
      if (term.trim())
        try {
          const r = await api<Row[]>("search", { term });
          if (live) set(r);
        } catch {
          if (live) set([]);
        }
    }, 240);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [term]);
  return (
    <>
      <button onClick={open}>
        <Search />
        Search <kbd>Ctrl K</kbd>
      </button>
      <dialog ref={ref} aria-label="Search workspace">
        <div className="stack">
          <input
            autoFocus
            placeholder="Find a page, goal, subject or activity"
            aria-label="Find"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
          {pages
            .filter((s) => s.toLowerCase().includes(term.toLowerCase()))
            .map((s) => (
              <a
                key={s}
                href={"#" + encodeURIComponent(s)}
                onClick={() => ref.current?.close()}
              >
                {s}
                <ArrowUpRight />
              </a>
            ))}
          {results.map((r) => (
            <a
              key={r.id}
              href={"#" + encodeURIComponent(r.page)}
              onClick={() => ref.current?.close()}
            >
              {r.title}
              <small>{r.page}</small>
            </a>
          ))}
          <button onClick={() => ref.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}
