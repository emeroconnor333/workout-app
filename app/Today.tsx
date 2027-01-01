import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Dumbbell,
  Layers3,
  Moon,
  Timer,
  Route,
} from "lucide-react";
import { nextRoutine, shift, weekday } from "./training";
import type { Data, Routine } from "./model";

function format(key: string, options: Intl.DateTimeFormatOptions) {
  return new Date(key + "T12:00:00").toLocaleDateString("en-GB", options);
}
export default function Today({
  data,
  today,
  onStart,
  edit,
  progress,
}: {
  data: Data;
  today: string;
  onStart: (r: Routine) => void;
  edit: () => void;
  progress: () => void;
}) {
  const [selected, select] = useState(today);
  const { plan, session, history, sample } = data;
  const completed = history.find((log) => log.date === selected);
  const active = !!session;
  const next = nextRoutine(plan, selected, !!completed);
  const routine = session?.routine ?? next?.routine;
  const scheduled = plan.days[weekday(selected)];
  const recovery = !scheduled && !completed;
  const dayName = next && format(next.day, { weekday: "long" });
  const label = active
    ? "In progress"
    : next?.day === today
      ? "Today’s workout"
      : next?.day === selected
        ? dayName + "’s workout"
        : "Next up · " + dayName;
  const exercises = routine?.exercises ?? [];
  const sets = exercises.reduce((total, e) => total + e.sets, 0);
  const home =
    routine?.id === "gym" && !active
      ? plan.routines.find((r) => r.id === "home")
      : undefined;
  const distance =
    exercises.length === 1 && exercises[0].unit === "km" ? exercises[0] : null;
  const minutes =
    routine?.minutes ??
    5 +
      5 *
        Math.round(
          exercises.reduce(
            (total, e) => total + 60 + 45 * e.sets + e.rest * (e.sets - 1),
            0,
          ) / 300,
        );
  return (
    <>
      <div className="between date">
        <h1>
          {selected === today ? "Today" : format(selected, { weekday: "long" })}
        </h1>
        <span>
          {format(selected, { day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => {
          const key = shift(today, i - weekday(today));
          const done = history.some((log) => log.date === key);
          return (
            <button
              key={key}
              aria-label={
                format(key, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                }) +
                (done ? ", completed" : plan.days[i] ? ", workout" : ", rest")
              }
              aria-pressed={selected === key}
              onClick={() => select(key)}
            >
              <small>{format(key, { weekday: "short" })}</small>
              <strong>{Number(key.slice(-2))}</strong>
              {done ? (
                <Check size={13} strokeWidth={3} />
              ) : (
                <i className={plan.days[i] ? "dot" : ""} />
              )}
            </button>
          );
        })}
      </div>
      {!active && completed && (
        <button className="notice" onClick={progress}>
          <Check /> {completed.routine.name} complete <ArrowRight size={18} />
        </button>
      )}
      {!active && recovery && routine && (
        <div className="notice">
          <Moon size={18} />
          Rest day · Take time to recover
        </div>
      )}
      <div className="dashboard">
        <div>
          {routine ? (
            <>
              {" "}
              <section className="hero">
                <div className="eyebrow">
                  <i />
                  {label}
                </div>
                <h2>{routine.name}</h2>
                <div className="meta">
                  {distance ? (
                    <span>
                      <Route />
                      {distance.reps} km
                    </span>
                  ) : (
                    <>
                      <span>
                        <Clock3 />
                        {minutes} min
                      </span>
                      <span>
                        <Dumbbell />
                        {exercises.length}{" "}
                        {exercises.length === 1 ? "exercise" : "exercises"}
                      </span>
                      <span>
                        <Layers3 />
                        {sets} {sets === 1 ? "set" : "sets"}
                      </span>
                    </>
                  )}
                </div>
                <button className="primary" onClick={() => onStart(routine)}>
                  {active
                    ? "Resume workout"
                    : next?.day === today
                      ? "Start workout"
                      : "Start now"}
                  <ArrowRight size={21} />
                </button>
              </section>
              {home && (
                <button
                  className="secondary alternative"
                  onClick={() => onStart(home)}
                >
                  Start {home.name} instead <ArrowRight size={17} />
                </button>
              )}
              {routine.description && (
                <p className="tip">{routine.description}</p>
              )}
            </>
          ) : (
            <section className="card empty">
              <h2>No workout scheduled</h2>
              <p>Choose your gym days or start a routine from your plan.</p>
              <button onClick={edit} className="primary">
                Open plan <ArrowRight />
              </button>
            </section>
          )}
        </div>
        {routine && (
          <section className="lineup">
            <div className="between">
              <h2>Exercises</h2>
              <button onClick={edit}>
                {sample ? "Edit plan" : "View plan"} <ArrowRight size={16} />
              </button>
            </div>
            <div className="card">
              {exercises.map((e, i) => (
                <details key={e.id}>
                  <summary>
                    <span className="num">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <b>{e.name}</b>
                      <small>
                        {e.sets > 1 && e.sets + " sets × "}
                        {e.reps} {e.unit ?? "reps"}
                      </small>
                    </span>
                    <ChevronDown size={18} />
                  </summary>
                  <div className="cue">
                    {e.rest > 0 && (
                      <span>
                        <Timer size={16} />
                        Rest {e.rest}s between sets
                      </span>
                    )}
                    {e.note && <p>{e.note}</p>}
                  </div>
                </details>
              ))}
            </div>
            {!distance && (
              <p className="tip">
                Warm up first with easy movement and lighter sets. Choose a load
                that leaves 2–3 good reps in reserve. Stop if you feel pain.
              </p>
            )}
          </section>
        )}
      </div>
    </>
  );
}
