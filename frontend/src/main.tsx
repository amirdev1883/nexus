import { Experience, Palette } from "./Experience";
import { CalendarDays, Newspaper, Shield } from "lucide-react";
import { Insights } from "./Insights";
import { ChartColumn, Trophy } from "lucide-react";
import { Orbit } from "lucide-react";
import { BookOpen, Bookmark, Brain } from "lucide-react";
import { LibraryBig } from "lucide-react";
import { Planning, widgets } from "./Planning";
import {
  LayoutDashboard,
  ListChecks,
  Flag,
  Layers,
  History,
} from "lucide-react";
import { useState, useEffect, type FormEvent, Suspense, lazy } from "react";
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
import "./desktop.css";

const Extras = lazy(() =>
  import("./Extras").then((m) => ({ default: m.Extras })),
);
const Coach = lazy(() => import("./Coach").then((m) => ({ default: m.Coach })));
const Revision = lazy(() =>
  import("./Revision").then((m) => ({ default: m.Revision })),
);
const Library = lazy(() =>
  import("./Library").then((m) => ({ default: m.Library })),
);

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
              displayName: String(f.get("displayName")).trim(),
              location: String(f.get("location")).trim(),
              background: String(f.get("background")).trim(),
              backupHours: Number(f.get("backupHours")),
              allowPlainExport: f.has("allowPlainExport"),
              hide: f.getAll("hide").map(String),
              theme: String(f.get("theme")),
              accent: String(f.get("accent")),
              motion: f.has("motion"),
              density: String(f.get("density")),
              effects: f.has("effects"),
              pauseAI: f.has("pauseAI"),
              pauseFeeds: f.has("pauseFeeds"),
              pauseReports: f.has("pauseReports"),
              quality: String(f.get("quality")),
              sound: f.has("sound"),
              rewards: f.has("rewards"),
              layout: Object.fromEntries(
                widgets.map((w) => [
                  w,
                  {
                    rank: Number(f.get(w + "Rank")),
                    size: String(f.get(w + "Size")),
                  },
                ]),
              ),
              shareMemory: f.has("shareMemory"),
              quizDifficulty: String(f.get("quizDifficulty")),
              quizCount: Number(f.get("quizCount")),
              studyMinutes: Number(f.get("studyMinutes")),
              intervals: String(f.get("intervals")),
              masteryWindow: Number(f.get("masteryWindow")),
              shareSchedule: f.has("shareSchedule"),
              shareMaterials: f.has("shareMaterials"),
              tone: String(f.get("tone")),
              interests: String(f.get("interests")),
              readingMinutes: Number(f.get("readingMinutes")),
              shareLearning: f.has("shareLearning"),
              shareGoals: f.has("shareGoals"),
              sharePlan: f.has("sharePlan"),
              automaticCoach: f.has("automaticCoach"),
              reportTime: String(f.get("reportTime")),
            },
          });
        }}
      >
        <h2>Personal day</h2>
        <label>
          Display name
          <input
            name="displayName"
            maxLength={80}
            defaultValue={String(p.displayName ?? "")}
            placeholder={owner.name}
          />
        </label>
        <details>
          <summary>Private profile</summary>
          <p>
            These optional details stay in this installation and its exports.
            They are excluded from mentor context.
          </p>
          <label>
            Location
            <input
              name="location"
              maxLength={100}
              defaultValue={String(p.location ?? "")}
            />
          </label>
          <label>
            Background and commitments
            <textarea
              name="background"
              maxLength={1500}
              defaultValue={String(p.background ?? "")}
            />
          </label>
        </details>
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
          Animation quality
          <select name="quality" defaultValue={String(p.quality ?? "Balanced")}>
            <option>Eco</option>
            <option>Balanced</option>
            <option>High</option>
          </select>
        </label>
        <p>
          Eco limits the mentor animation to 12 fps. Balanced uses 24 fps and
          High uses 36 fps. Roadmaps redraw on interaction. Reduced motion
          overrides effects.
        </p>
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
        <details>
          <summary>Background activity</summary>
          <p>
            Pausing keeps your existing records. Calls already sent may finish.
            Resume only when you want background work to continue.
          </p>
          {[
            [
              "pauseAI",
              "Pause new AI requests and block queued requests at dispatch",
            ],
            ["pauseFeeds", "Pause subscribed news updates"],
            ["pauseReports", "Pause scheduled reports (catch up on resume)"],
          ].map(([key, label]) => (
            <label key={key} className="line">
              <input
                name={key}
                type="checkbox"
                defaultChecked={p[key] === true}
              />
              {label}
            </label>
          ))}
        </details>
        <details>
          <summary>Hide sidebar shortcuts</summary>
          <p>
            Hidden pages are still available through search. Subscriptions and
            history are unchanged.
          </p>
          {[
            "Daily Planner",
            "Main Goal",
            "Side Goals",
            "Subjects",
            "Revision",
            "Quizzes",
            "Saved Questions",
            "History",
            "AI Mentor",
            "Calendar",
            "News",
            "CTF Progress",
            "Analytics",
          ].map((name) => (
            <label key={name}>
              <input
                name="hide"
                value={name}
                type="checkbox"
                defaultChecked={p.hide?.includes(name)}
              />
              {name}
            </label>
          ))}
        </details>
        <h2>Dashboard</h2>
        <details>
          <summary>Arrange dashboard widgets</summary>
          {widgets.map((w, i) => (
            <div className="line" key={w}>
              <b style={{ flex: 1 }}>{w}</b>
              <label>
                Order
                <input
                  aria-label={w + " order"}
                  name={w + "Rank"}
                  type="number"
                  min={1}
                  max={99}
                  required
                  defaultValue={p.layout?.[w]?.rank ?? i + 1}
                />
              </label>
              <label>
                Width
                <select
                  aria-label={w + " width"}
                  name={w + "Size"}
                  defaultValue={
                    p.layout?.[w]?.size ??
                    ((w === "Timer" && p.hideTimer) ||
                    (w === "Up next" && p.hideSuggestions)
                      ? "Hidden"
                      : "Standard")
                  }
                >
                  <option>Standard</option>
                  <option>Full row</option>
                  <option>Hidden</option>
                </select>
              </label>
            </div>
          ))}
        </details>
        <h2>Revision</h2>
        <div className="grid">
          <label>
            Default question count
            <input
              type="number"
              min="1"
              max="20"
              name="quizCount"
              required
              defaultValue={Number(p.quizCount ?? 5)}
            />
          </label>
          <label>
            Default difficulty
            <select
              name="quizDifficulty"
              defaultValue={String(p.quizDifficulty ?? "Adaptive")}
            >
              {["Adaptive", "Easy", "Medium", "Hard"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Available study minutes per day · zero for unspecified
            <input
              type="number"
              min={0}
              max={1440}
              name="studyMinutes"
              required
              defaultValue={Number(p.studyMinutes ?? 0)}
            />
          </label>
          <label>
            Mastery window (completed assessments per part)
            <select
              name="masteryWindow"
              defaultValue={String(p.masteryWindow ?? 5)}
            >
              {[3, 5, 10].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <p>
            Recalculates rolling trends. Saved grades and past reports stay
            unchanged.
          </p>
          <label>
            Review intervals in days
            <input
              name="intervals"
              required
              defaultValue={String(p.intervals ?? "1,3,7,14,30")}
            />
          </label>
        </div>
        <h2>News</h2>
        <label>
          Default interest filter
          <input
            name="interests"
            maxLength={80}
            defaultValue={String(p.interests ?? "")}
          />
        </label>
        <label>
          Daily reading target (minutes)
          <input
            required
            type="number"
            min={5}
            max={30}
            name="readingMinutes"
            defaultValue={Number(p.readingMinutes ?? 10)}
          />
        </label>
        <h2>Coach permissions</h2>
        <label>
          Mentoring style
          <select name="tone" defaultValue={String(p.tone ?? "Balanced")}>
            {["Balanced", "Socratic", "Direct", "Encouraging"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <p>
          These options apply to mentor conversations, including inline
          discussions. Provider permission and spending limits are set
          separately in private configuration.
        </p>
        <label>
          <input
            type="checkbox"
            name="shareLearning"
            defaultChecked={!!p.shareLearning}
          />{" "}
          Share part names, mastery, retention and recent missed questions
        </label>
        <label>
          <input
            type="checkbox"
            name="shareGoals"
            defaultChecked={!!p.shareGoals}
          />{" "}
          Share goals, challenge statistics and recent recommendations
        </label>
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
            name="shareSchedule"
            defaultChecked={p.shareSchedule === true}
          />{" "}
          Share up to 12 calendar titles and times in the next 7 days with the
          mentor (includes recurring commitments)
        </label>
        <label>
          <input
            type="checkbox"
            name="shareMaterials"
            defaultChecked={p.shareMaterials === true}
          />{" "}
          Share the titles and first 500 characters of up to three recent active
          materials with the mentor. Requires the materials scope too.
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
        <h2>Backup and export</h2>
        <label>
          Encrypted backup interval (hours)
          <select name="backupHours" defaultValue={Number(p.backupHours ?? 24)}>
            {[6, 12, 24].map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        <p>
          The backup service checks every five minutes while running. Shorter
          intervals use more disk space. Check age and free space with{" "}
          <code>./nexus health</code>.
        </p>
        <label>
          <input
            name="allowPlainExport"
            type="checkbox"
            defaultChecked={p.allowPlainExport !== false}
          />{" "}
          Allow local plaintext export with <code>./nexus export NAME</code>
        </label>
        <p>
          Exports include private records and original files. Turning this off
          preserves existing exports and encrypted backups.
        </p>
        <button className="primary">Save preferences</button>
      </form>
    </>
  );
}
function currentPage() {
  try {
    return (
      decodeURIComponent(location.hash.slice(1).split("?")[0]) || "Dashboard"
    );
  } catch {
    return "Dashboard";
  }
}
function App() {
  const [owner, setOwner] = useState<Profile>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [compact, collapse] = useState(false);
  const [route, navigate] = useState(location.hash);
  const requested = currentPage();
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
      navigate(location.hash);
      window.scrollTo(0, 0);
      setNotice("");
      setError("");
    };
  }, []);
  const message = (error || notice) && (
    <div
      role={error ? "alert" : "status"}
      className={error ? "error" : "notice"}
    >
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
  if (owner === undefined && !error)
    return (
      <div className="login" role="status">
        Opening workspace…
      </div>
    );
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
  const page = routes.some(([name]) => name === requested)
    ? requested
    : "Dashboard";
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
        <aside aria-label="Workspace navigation">
          <Brand />
          <nav>
            {routes
              .filter(
                ([name]) =>
                  !p.hide?.includes(name) &&
                  (name !== "Achievements" || p.rewards !== false),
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
            aria-label="Sign out"
            onClick={() =>
              act(async () => {
                await api("auth/logout", {});
                sessionStorage.removeItem("nexus-focus");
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
              aria-pressed={compact}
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
          <div className="content" key={route}>
            {message}
            <Suspense
              fallback={
                <div role="status" className="panel">
                  Loading {page}…
                </div>
              }
            >
              <fieldset disabled={busy} aria-busy={busy}>
                {["Calendar", "News", "CTF Progress"].includes(page) ? (
                  <Extras page={page} key={page} />
                ) : ["Analytics", "Achievements"].includes(page) ? (
                  <Insights page={page} />
                ) : page === "AI Mentor" ? (
                  <Coach />
                ) : ["Revision", "Quizzes", "Saved Questions"].includes(
                    page,
                  ) ? (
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
                  <Planning
                    key={page}
                    page={page}
                    name={String(p.displayName || owner.name)}
                  />
                )}
              </fieldset>
            </Suspense>
          </div>
        </main>
      </div>
    </Experience.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
