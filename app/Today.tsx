import { useState } from "react";
import { ArrowRight, Check, Clock3, Dumbbell, Moon, Route } from "lucide-react";
import { nextRoutine, shift, weekday } from "./training";
import type { Data, Routine } from "./model";

function format(key: string, options: Intl.DateTimeFormatOptions) {
  return new Date(key + "T12:00:00").toLocaleDateString("en-GB", options);
}
export default function Today({
  data,
  today,
  onStart,
  onDone,
  edit,
  onUndo,
}: {
  data: Data;
  today: string;
  onStart: (r: Routine) => void;
  onDone: (r: Routine) => void;
  edit: () => void;
  onUndo: (id: string) => void;
}) {
  const [selected, select] = useState(today);
  const [showHome, setShowHome] = useState(false);
  const { plan, history } = data;
  const completed =
    selected === today && data.timer
      ? undefined
      : history.find((item) => item.date === selected);
  const next = nextRoutine(plan, selected, !!completed);
  const alternative =
    next?.routine.id === "gym"
      ? plan.routines.find((r) => r.id === "home")
      : undefined;
  const active =
    selected === today && !showHome ? data.timer?.routine : undefined;
  const routine =
    active ??
    completed?.routine ??
    (showHome && alternative ? alternative : next?.routine);
  const recovery = !plan.days[weekday(selected)] && !completed;
  const label = active
    ? "In progress"
    : completed
      ? "Done"
      : showHome
        ? "Home option"
        : next?.day === today
          ? "Today’s workout"
          : next && "Next up · " + format(next.day, { weekday: "long" });
  const doneToday = history.find(
    (item) => item.date === today && item.routine.id === routine?.id,
  );
  const exercises = routine?.exercises ?? [];
  const distance =
    exercises.length === 1 && exercises[0].unit === "km" ? exercises[0] : null;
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
              onClick={() => {
                select(key);
                setShowHome(false);
              }}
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
              <section className="hero">
                <div className="eyebrow">
                  <i />
                  {label}
                </div>
                <div className="cover">
                  <h2>{routine.name}</h2>
                </div>
                <div className="meta">
                  {distance ? (
                    <span>
                      <Route />
                      {distance.reps} km
                    </span>
                  ) : (
                    <>
                      {routine.minutes && (
                        <span>
                          <Clock3 />
                          {routine.minutes} min
                        </span>
                      )}
                      <span>
                        <Dumbbell />
                        {exercises.length}{" "}
                        {exercises.length === 1 ? "exercise" : "exercises"}
                      </span>
                    </>
                  )}
                </div>
                {!completed && !doneToday && routine.id === "gym" && (
                  <button
                    className="primary guide-start"
                    onClick={() => onStart(routine)}
                  >
                    {data.timer ? "Resume workout" : "Start workout"}{" "}
                    <ArrowRight size={20} />
                  </button>
                )}
                {completed || doneToday ? (
                  <div className="done" role="status">
                    <Check />{" "}
                    {completed && selected !== today
                      ? "Completed"
                      : "Done today"}
                    {(!completed || selected === today) && doneToday && (
                      <button onClick={() => onUndo(doneToday.id)}>Undo</button>
                    )}
                  </div>
                ) : (
                  <button
                    className={
                      routine.id === "gym" ? "secondary quick-done" : "primary"
                    }
                    onClick={() => {
                      onDone(routine);
                      select(today);
                      setShowHome(false);
                    }}
                  >
                    <Check size={21} />
                    {selected === today ? "Mark as done" : "Mark done today"}
                  </button>
                )}
              </section>
              {alternative && !completed && !data.timer && (
                <button
                  className="secondary alternative"
                  onClick={() => setShowHome(!showHome)}
                >
                  {showHome
                    ? "Back to " + next?.routine.name
                    : "Use " + alternative.name + " instead"}{" "}
                  <ArrowRight size={17} />
                </button>
              )}
              {routine.id !== "gym" && routine.description && (
                <p className="tip">{routine.description}</p>
              )}
            </>
          ) : (
            <section className="card empty">
              <h2>No workout scheduled</h2>
              <p>Choose your gym days or mark a routine as done in Plan.</p>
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
                Edit plan <ArrowRight size={16} />
              </button>
            </div>
            <div className="card">
              {exercises.map((e, i) => (
                <div className="movement" key={e.id}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <b>{e.name}</b>
                    <small>
                      {e.sets > 1 && e.sets + " × "}
                      {e.reps} {e.unit ?? "reps"}
                      {e.rest > 0 && " · " + e.rest + "s rest"}
                      {e.note && " · " + e.note}
                    </small>
                  </div>
                </div>
              ))}
            </div>
            {routine.id === "gym" && routine.description && (
              <p className="tip">{routine.description}</p>
            )}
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
