import { useEffect, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { advance, duration, ready, remaining, timerKey } from "./timer";
import type { Data, Timer } from "./model";
import styles from "./Guide.module.css";

export default function Guide({
  data,
  timer,
  save,
  exit,
  finish,
}: {
  data: Data;
  timer: Timer;
  save: (d: Data) => void;
  exit: () => void;
  finish: () => void;
}) {
  const { routine, index, set, rest, deadline } = timer;
  const exercise = routine.exercises[index];
  const [now, setNow] = useState(Date.now);
  const length = duration(data, routine, index, rest);
  const [mins, setMins] = useState(String(Math.floor(length / 60)));
  const [secs, setSecs] = useState(String(length % 60));
  const total = Number(mins) * 60 + Number(secs);
  const valid = total > 0 && Number(secs) < 60;
  const ms = remaining(timer, now);
  const running = deadline !== null && ms > 0;
  useEffect(() => {
    if (!running) return;
    const refresh = () => setNow(Date.now());
    const id = window.setInterval(refresh, 200);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [running]);
  const seconds = Math.ceil(ms / 1000);
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  function update(next: Timer) {
    save({ ...data, timer: next });
  }
  function change(m: string, s: string) {
    if (!/^\d{0,2}$/.test(m) || !/^\d{0,2}$/.test(s)) return;
    setMins(m);
    setSecs(s);
    const value = Number(m) * 60 + Number(s);
    if (!value || Number(s) > 59) return;
    save({
      ...data,
      durations: {
        ...data.durations,
        [timerKey(routine, exercise, rest)]: value,
      },
      timer: { ...timer, remaining: value * 1000, deadline: null },
    });
  }
  function toggle() {
    const time = Date.now();
    setNow(time);
    const left = remaining(timer, time);
    update({
      ...timer,
      remaining: left,
      deadline: running ? null : time + left,
    });
  }
  function move(next: Timer) {
    update(next);
    window.scrollTo(0, 0);
  }
  const next = advance(data, timer);
  const previous =
    rest || set > 0
      ? ready(data, routine, index, rest ? set : set - 1)
      : index > 0
        ? ready(data, routine, index - 1, routine.exercises[index - 1].sets - 1)
        : null;
  const last = index === routine.exercises.length - 1;
  return (
    <div className={styles.guide}>
      <div className={styles.top}>
        <button className="icon" aria-label="Exit workout" onClick={exit}>
          <ArrowLeft />
        </button>
        <strong>{routine.name}</strong>
        <span>
          {index + 1} / {routine.exercises.length}
        </span>
      </div>
      <progress
        aria-label="Exercise progress"
        max={routine.exercises.length}
        value={index + 1}
      />
      <div className={styles.title}>
        <div className="eyebrow">
          {rest ? "Rest after set" : "Set"} {set + 1} of {exercise.sets}
        </div>
        <h1>{rest ? "Rest" : exercise.name}</h1>
        <p>
          {rest
            ? "Up next: " + exercise.name
            : exercise.reps + " " + (exercise.unit ?? "reps")}
        </p>
        {!rest && exercise.note && <small>{exercise.note}</small>}
      </div>
      <div
        className={styles.clock}
        style={
          {
            "--angle": Math.min(360, (ms / (length * 1000)) * 360) + "deg",
          } as CSSProperties
        }
      >
        <div className={styles.face}>
          <strong role="timer">{clock}</strong>
          <span role="status">
            {ms === 0
              ? "Time’s up"
              : running
                ? "Running"
                : ms === length * 1000
                  ? "Ready"
                  : "Paused"}
          </span>
        </div>
      </div>
      <div className={styles.duration}>
        <label>
          <input
            disabled={running}
            aria-label="Minutes"
            inputMode="numeric"
            value={mins}
            onFocus={(e) => e.target.select()}
            onChange={(e) => change(e.target.value, secs)}
          />{" "}
          min
        </label>
        :
        <label>
          <input
            disabled={running}
            aria-label="Seconds"
            inputMode="numeric"
            value={secs}
            onFocus={(e) => e.target.select()}
            onChange={(e) => change(mins, e.target.value)}
          />{" "}
          sec
        </label>
      </div>
      {!valid && (
        <small role="alert">
          Enter 1 second to 99 minutes 59 seconds. Seconds must be under 60.
        </small>
      )}
      <div className={styles.controls}>
        <button className="primary" onClick={toggle} disabled={!valid || !ms}>
          {running ? <Pause /> : <Play />}
          {running ? "Pause" : ms && ms < length * 1000 ? "Resume" : "Play"}
        </button>
        <button
          className="secondary"
          onClick={() => {
            setMins(String(Math.floor(length / 60)));
            setSecs(String(length % 60));
            update(ready(data, routine, index, set, rest));
          }}
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </div>
      <div className={styles.steps}>
        <button
          className="secondary"
          aria-label="Previous step"
          disabled={!previous}
          onClick={() => previous && move(previous)}
        >
          <ChevronLeft />
        </button>
        <button
          className={next ? "secondary" : "primary"}
          onClick={() => (next ? move(next) : finish())}
        >
          {!next
            ? "Finish workout"
            : rest && ms
              ? "Skip rest"
              : next.rest
                ? "Rest timer"
                : next.index !== index
                  ? "Next exercise"
                  : "Next set"}
          {next ? <ArrowRight size={18} /> : <Check size={18} />}
        </button>
      </div>
      <div className={styles.jump}>
        <button
          disabled={index === 0}
          onClick={() => move(ready(data, routine, index - 1))}
        >
          <ChevronLeft size={16} />
          Previous exercise
        </button>
        {!last && next?.index === index && (
          <button onClick={() => move(ready(data, routine, index + 1))}>
            Next exercise
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
