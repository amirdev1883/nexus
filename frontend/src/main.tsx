import { Experience, Palette } from "./Experience";
import { Extras } from "./Extras";
import { CalendarDays, Newspaper, Shield } from "lucide-react";
import { Insights } from "./Insights";
import { ChartColumn, Trophy } from "lucide-react";
import { Coach } from "./Coach";
import { Orbit } from "lucide-react";
import { Revision } from "./Revision";
import { BookOpen, Bookmark, Brain } from "lucide-react";
import { Library } from "./Library";
import { LibraryBig } from "lucide-react";
import { Planning } from "./Planning";
import {
  LayoutDashboard,
  ListChecks,
  Flag,
  Layers,
  History,
} from "lucide-react";
import { useState, useEffect, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  Settings,
  PanelLeft,
  LogOut,
  ShieldCheck,
  ArrowRight,
  Command,
} from "lucide-react";
import { api, type Profile } from "./api";
import "@fontsource-variable/inter";
import "./theme.css";

function Brand() {
  return (
    <div className="brand">
      <svg viewBox="0 0 40 40" width="33" aria-hidden>
        <defs>
          <linearGradient id="a" x2="1" y2="1">
            <stop stopColor="#80faff" />
            <stop offset="1" stopColor="#596bff" />
          </linearGradient>
        </defs>
        <path
          fill="url(#a)"
          d="M3 33V6h7l20 19V6h7v27h-7L10 14v19zm12-27h10v10zM25 33H15V23z"
        />
      </svg>
      <b>NEXUS</b>
    </div>
  );
}
function SettingsPage({
  owner,
  save,
}: {
  owner: Profile;
  save: (o: Profile) => void;
}) {
  const p = owner.preferences;
  return (
    <>
      <header>
        <div>
          <small>WORKSPACE</small>
          <h1>Settings</h1>
        </div>
        <ShieldCheck />
      </header>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save({
            ...owner,
            zone: String(f.get("zone")),
            boundary: String(f.get("boundary")),
            preferences: {
              ...p,
              theme: String(f.get("theme")),
              accent: String(f.get("accent")),
              motion: f.has("motion"),
              density: String(f.get("density")),
              effects: f.has("effects"),
              sound: f.has("sound"),
              rewards: f.has("rewards"),
              hideTimer: f.has("hideTimer"),
              hideSuggestions: f.has("hideSuggestions"),
              shareMemory: f.has("shareMemory"),
              sharePlan: f.has("sharePlan"),
              automaticCoach: f.has("automaticCoach"),
              reportTime: String(f.get("reportTime")),
            },
          });
        }}
      >
        <h2>Personal day</h2>
        <p>
          Adjust when a new day begins. Recorded days keep their original dates.
        </p>
        <div className="grid">
          <label>
            Timezone
            <input
              name="zone"
              list="zones"
              required
              defaultValue={owner.zone}
            />
          </label>
          <datalist id="zones">
            {Intl.supportedValuesOf("timeZone").map((z) => (
              <option key={z}>{z}</option>
            ))}
          </datalist>
          <label>
            Daily reset
            <input
              type="time"
              name="boundary"
              required
              defaultValue={owner.boundary}
            />
          </label>
        </div>
        <h2>Appearance</h2>
        <div className="grid">
          <label>
            Theme
            <select name="theme" defaultValue={p.theme}>
              <option>Midnight</option>
              <option>Light</option>
            </select>
          </label>
          <label>
            Density
            <select name="density" defaultValue={p.density}>
              <option>Comfortable</option>
              <option>Compact</option>
            </select>
          </label>
          <label>
            Accent
            <input
              type="color"
              name="accent"
              defaultValue={p.accent ?? "#608cff"}
            />
          </label>
        </div>
        <label>
          <input type="checkbox" name="motion" defaultChecked={p.motion} />{" "}
          Reduce motion
        </label>
        <label>
          <input type="checkbox" name="effects" defaultChecked={p.effects} />{" "}
          Optional 3D effects
        </label>
        <label>
          <input type="checkbox" name="sound" defaultChecked={p.sound} /> Sound
          effects
        </label>
        <label>
          <input
            type="checkbox"
            name="rewards"
            defaultChecked={p.rewards !== false}
          />{" "}
          Show rewards
        </label>
        <h2>Dashboard</h2>
        <div className="row">
          <label>
            <input
              type="checkbox"
              name="hideTimer"
              defaultChecked={!!p.hideTimer}
            />{" "}
            Hide timer
          </label>
          <label>
            <input
              type="checkbox"
              name="hideSuggestions"
              defaultChecked={!!p.hideSuggestions}
            />{" "}
            Hide upcoming activities
          </label>
        </div>
        <h2>Coach permissions</h2>
        <label>
          Report time (local)
          <input
            type="time"
            required
            name="reportTime"
            defaultValue={String(p.reportTime ?? "06:00")}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="shareMemory"
            defaultChecked={!!p.shareMemory}
          />{" "}
          Share memory with the mentor
        </label>
        <label>
          <input
            type="checkbox"
            name="sharePlan"
            defaultChecked={!!p.sharePlan}
          />{" "}
          Share today’s task titles and activity totals with the mentor
        </label>
        <label>
          <input
            type="checkbox"
            name="automaticCoach"
            defaultChecked={!!p.automaticCoach}
          />{" "}
          Request AI interpretation of new period totals automatically when
          permitted
        </label>
        <button className="primary">Save preferences</button>
      </form>
    </>
  );
}
function App() {
  const [owner, setOwner] = useState<Profile>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [compact, collapse] = useState(false);
  const [page, navigate] = useState(
    decodeURIComponent(location.hash.slice(1)) || "Dashboard",
  );
  async function act(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    setOwner(await api<Profile>("auth/session"));
  }
  useEffect(() => {
    void act(refresh);
    window.onhashchange = () => {
      navigate(decodeURIComponent(location.hash.slice(1)));
      setNotice("");
      setError("");
    };
  }, []);
  const message = (
    <div role="alert" className={error ? "error" : "notice"}>
      {error || notice}
    </div>
  );
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    void act(async () => {
      setOwner(await api<Profile>("auth/login", data));
    });
  }
  if (!owner?.name)
    return (
      <div className="login">
        <form className="panel stack" onSubmit={login}>
          <Brand />
          <h1>Welcome back</h1>
          <p>Sign in to your private workspace.</p>
          <label>
            Username
            <input required autoComplete="username" name="username" />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              autoComplete="current-password"
              name="password"
            />
          </label>
          <button className="primary" disabled={busy}>
            Sign in <ArrowRight />
          </button>
          {message}
          <small>
            <ShieldCheck /> LOCAL WORKSPACE
          </small>
        </form>
      </div>
    );
  const p = owner.preferences;
  const routes = [
    ["Dashboard", LayoutDashboard],
    ["Daily Planner", ListChecks],
    ["Main Goal", Flag],
    ["Side Goals", Layers],
    ["Subjects", LibraryBig],
    ["Revision", BookOpen],
    ["Quizzes", Brain],
    ["Saved Questions", Bookmark],
    ["History", History],
    ["AI Mentor", Orbit],
    ["Calendar", CalendarDays],
    ["News", Newspaper],
    ["CTF Progress", Shield],
    ["Analytics", ChartColumn],
    ["Achievements", Trophy],
    ["Settings", Settings],
  ] as const;
  return (
    <Experience.Provider value={p}>
      <div
        className={
          "shell " +
          (compact ? "collapsed " : "") +
          (p.theme === "Light" ? "light " : "") +
          (p.density === "Compact" ? "dense " : "") +
          (p.motion ? "reduced" : "")
        }
        style={{ "--accent": p.accent ?? "#608cff" } as React.CSSProperties}
      >
        <aside>
          <Brand />
          <nav>
            {routes
              .filter(
                ([name]) => name !== "Achievements" || p.rewards !== false,
              )
              .map(([name, Icon]) => (
                <a
                  key={name}
                  aria-label={name}
                  title={name}
                  href={"#" + encodeURIComponent(name)}
                  aria-current={page === name ? "page" : undefined}
                >
                  <Icon />
                  <span>{name}</span>
                </a>
              ))}
          </nav>
          <button
            title="Sign out"
            onClick={() =>
              act(async () => {
                await api("auth/logout", {});
                location.reload();
              })
            }
          >
            <LogOut />
            <span>Sign out</span>
          </button>
        </aside>
        <main>
          <div className="bar">
            <button
              aria-label="Toggle navigation"
              onClick={() => collapse(!compact)}
            >
              <PanelLeft />
            </button>
            <b>{page}</b>
            <span className="push" />
            <Palette pages={routes.map(([name]) => name)} />
            <small>
              <ShieldCheck /> LOCAL
            </small>
            <div className="avatar">{owner.name[0].toUpperCase()}</div>
          </div>
          <div className="content">
            {message}
            <fieldset disabled={busy} aria-busy={busy}>
              {["Calendar", "News", "CTF Progress"].includes(page) ? (
                <Extras page={page} key={page} />
              ) : ["Analytics", "Achievements"].includes(page) ? (
                <Insights page={page} />
              ) : page === "AI Mentor" ? (
                <Coach />
              ) : ["Revision", "Quizzes", "Saved Questions"].includes(page) ? (
                <Revision page={page} />
              ) : page === "Subjects" ? (
                <Library />
              ) : page === "Settings" ? (
                <SettingsPage
                  owner={owner}
                  save={(o) =>
                    act(async () => {
                      await api("preferences", o);
                      await refresh();
                      setNotice("Preferences saved.");
                    })
                  }
                />
              ) : (
                <Planning page={page} name={owner.name} />
              )}
            </fieldset>
          </div>
        </main>
      </div>
    </Experience.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
