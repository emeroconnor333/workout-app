"use client";
import { useEffect, useState, useRef } from "react";
import {
  Flame,
  Settings2,
  House,
  CalendarDays,
  ChartNoAxesColumn,
} from "lucide-react";
import { dateKey, type Data, type Routine } from "./model";
import {
  initial,
  replacePlan,
  markDone,
  undoDone,
  upgradeStarter,
} from "./training";
import { backupSchema } from "./backup";
import { streak } from "./streak";
import { setupOffline } from "./offline";
import Guide from "./Guide";
import { ready } from "./timer";
import Plan from "./Plan";
import Progress from "./Progress";

import Today from "./Today";
import Settings from "./Settings";

const key = "repday-v1";
const tabs = [
  ["Today", House],
  ["Plan", CalendarDays],
  ["Progress", ChartNoAxesColumn],
] as const;
type Page = (typeof tabs)[number][0] | "Settings" | "Guide";
export default function App() {
  const [page, setPage] = useState<Page>("Today");
  const [data, setData] = useState<Data>();
  const [today, setToday] = useState("");
  const [offlineWarning, warnOffline] = useState("");
  const [warning, warn] = useState("");
  const snapshot = useRef<string | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  const [viewDate, setViewDate] = useState(0);
  useEffect(() => {
    const refresh = () => setToday(dateKey());
    refresh();
    try {
      const saved = localStorage.getItem(key);
      snapshot.current = saved;
      const loaded = saved
        ? backupSchema.parse(JSON.parse(saved))
        : initial(dateKey());
      const current = upgradeStarter(loaded, dateKey());
      if (current === loaded) setData(loaded);
      else save(current);
    } catch {
      warn(
        "Unable to read saved data. Restore a backup in Settings to replace it. Changes here will not be saved.",
      );
      setUnreadable(true);
      setData(initial(dateKey()));
    }
    const interval = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    if (process.env.NODE_ENV === "production") void setupOffline(warnOffline);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  function save(next: Data, restoring = false) {
    setData(next);
    if (unreadable && !restoring) return;
    try {
      if (localStorage.getItem(key) !== snapshot.current) {
        warn(
          "Data changed in another tab. Export your changes in Settings, then reload. Changes here are not saved.",
        );
        return;
      }
      const encoded = JSON.stringify(next);
      localStorage.setItem(key, encoded);
      snapshot.current = encoded;
      setUnreadable(false);
      warn("");
    } catch {
      warn("Changes not saved. Export a backup from Settings before leaving.");
    }
  }
  function go(to: Page) {
    if (to === "Today") setViewDate((v) => v + 1);
    setPage(to);
    window.scrollTo(0, 0);
  }
  if (!data) return <main aria-busy="true" />;
  const { plan, history } = data;
  const completed = history.filter((item) => item.date === today);
  const onDone = (routine: Routine) => {
    setToday(dateKey());
    const next = markDone(data, routine);
    if (next.timer?.routine.id === routine.id)
      save({ ...next, timer: undefined });
    else save(next);
  };
  const onStart = (routine: Routine) => {
    if (!data.timer) save({ ...data, timer: ready(data, routine) });
    go("Guide");
  };
  const onUndo = (id: string) => save(undoDone(data, id, dateKey()));
  const count = streak(data, today);

  return (
    <main className={page === "Today" ? "home" : ""}>
      {offlineWarning && (
        <div role="status" className="warning">
          {offlineWarning}
        </div>
      )}
      {warning && (
        <div className="warning" role="alert">
          {warning}
        </div>
      )}
      {page === "Guide" && data.timer ? (
        <Guide
          key={data.timer.index + ":" + data.timer.set + ":" + data.timer.rest}
          data={data}
          timer={data.timer}
          save={save}
          exit={() => go("Today")}
          finish={() => {
            onDone(data.timer!.routine);
            go("Today");
          }}
        />
      ) : (
        <>
          <header>
            <button
              className="brand"
              onClick={() => go("Today")}
              aria-label="Workout Tracker home"
            >
              <span aria-hidden="true" />
              Workout Tracker
            </button>
            <button
              className="fire"
              aria-label={count + " day streak"}
              onClick={() => go("Progress")}
            >
              <Flame size={20} fill="currentColor" />
              {count}
            </button>
            <button
              className="icon"
              aria-label="Settings"
              onClick={() => go(page === "Settings" ? "Today" : "Settings")}
            >
              <Settings2 size={23} />
            </button>
          </header>
          {page === "Today" && (
            <Today
              key={today + viewDate}
              today={today}
              data={data}
              onStart={onStart}
              onDone={onDone}
              onUndo={onUndo}
              edit={() => go("Plan")}
            />
          )}
          {page === "Plan" && (
            <Plan
              plan={plan}
              activeId={data.timer?.routine.id}
              completed={completed}
              sample={data.sample}
              onSave={(p) => save(replacePlan(data, p, dateKey()))}
              onStart={onStart}
              onDone={onDone}
              onUndo={onUndo}
            />
          )}
          {page === "Progress" && (
            <Progress onUndo={onUndo} data={data} today={today} />
          )}
          {page === "Settings" && (
            <Settings data={data} today={today} save={save} />
          )}
          <nav>
            {tabs.map(([name, Icon]) => (
              <button
                key={name}
                aria-current={page === name ? "page" : undefined}
                onClick={() => go(name)}
              >
                <Icon size={23} />
                {name}
              </button>
            ))}
          </nav>
        </>
      )}
    </main>
  );
}
