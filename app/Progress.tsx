"use client";

import { useState } from "react";
import { ChevronDown, Dumbbell, Flame, TrendingUp } from "lucide-react";
import type { Data, Exercise, Log, Row } from "./model";
import { streak } from "./streak";
import styles from "./Progress.module.css";

function label(key: string, year = false) {
  return new Date(key + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: year ? "numeric" : undefined,
  });
}

function completed(log: Log) {
  return log.routine.exercises
    .map(({ name, unit = "reps" }, i) => ({
      key: `${unit}:${name.trim().toLowerCase()}`,
      name,
      unit,
      sets: log.rows[i].filter((row) => row.done),
    }))
    .filter((exercise) => exercise.sets.length);
}

type Unit = NonNullable<Exercise["unit"]>;

function describe(row: Row, unit: Unit) {
  if (unit !== "reps") {
    const quantity = `${row.reps} ${unit === "seconds" ? "s" : "km"}`;
    return Number(row.weight) > 0 ? `${row.weight} kg × ${quantity}` : quantity;
  }
  return Number(row.weight) > 0
    ? `${row.weight} kg × ${row.reps}`
    : `${row.reps} ${Number(row.reps) === 1 ? "rep" : "reps"}`;
}

type Workout = { log: Log; exercises: ReturnType<typeof completed> };

function Trends({ workouts }: { workouts: Workout[] }) {
  const [choice, setChoice] = useState("");
  const names = new Map<string, { name: string; unit: Unit }>();
  for (const { exercises } of workouts) {
    for (const { key, name, unit } of exercises) {
      if (!names.has(key)) names.set(key, { name, unit });
    }
  }
  const selected = names.has(choice) ? choice : names.keys().next().value;
  const exercise = selected && names.get(selected);
  if (!exercise) return null;
  const { unit } = exercise;

  const points = [];
  for (const { log, exercises } of workouts) {
    const sets = exercises
      .filter((e) => e.key === selected)
      .flatMap((e) => e.sets);
    if (!sets.length) continue;
    const [best] = sets.sort((a, b) => {
      const weight = Number(b.weight) - Number(a.weight);
      const quantity = Number(b.reps) - Number(a.reps);
      return unit === "reps" ? weight || quantity : quantity || weight;
    });
    points.push({ log, best });
    if (points.length === 5) break;
  }
  const weighted =
    unit === "reps" && points.some(({ best }) => Number(best.weight) > 0);
  const metric = (row: Row) => Number(weighted ? row.weight : row.reps);
  const max = Math.max(...points.map(({ best }) => metric(best))) || 1;
  const titles = {
    reps: weighted ? "Heaviest set" : "Most reps in a set",
    seconds: "Longest duration",
    km: "Longest distance",
  };
  return (
    <section className={styles.section}>
      <h2>Exercise trends</h2>
      <div className={`card ${styles.trend}`}>
        <div className={styles.picker}>
          <select
            aria-label="Exercise"
            value={selected}
            onChange={(e) => setChoice(e.target.value)}
          >
            {Array.from(names, ([key, { name, unit }]) => (
              <option key={key} value={key}>
                {name}
                {unit !== "reps" && ` (${unit})`}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden />
        </div>
        <p>
          {titles[unit]} · Last {points.length}{" "}
          {points.length === 1 ? "workout" : "workouts"}
        </p>
        {points.map(({ log, best }) => (
          <div className={styles.point} key={log.id}>
            <time dateTime={log.date}>{label(log.date)}</time>
            <div>
              <span style={{ width: (metric(best) / max) * 100 + "%" }} />
            </div>
            <strong>{describe(best, unit)}</strong>
          </div>
        ))}
        {points.length === 1 && <p>Log this exercise again to compare sets.</p>}
      </div>
    </section>
  );
}

function Entry({ log, exercises }: Workout) {
  const total = exercises.reduce((n, e) => n + e.sets.length, 0);
  return (
    <details className={`card ${styles.entry}`}>
      <summary>
        <span>
          <strong>{log.routine.name}</strong>
          <small>
            <time dateTime={log.date}>{label(log.date, true)}</time> · {total}{" "}
            {total === 1 ? "set" : "sets"} ·{" "}
            {Math.max(1, Math.round((log.finished - log.started) / 60000))} min
          </small>
        </span>
        <ChevronDown size={20} aria-hidden />
      </summary>
      {exercises.map(({ name, unit, sets }, i) => (
        <div key={i}>
          <strong>{name}</strong>
          <ol>
            {sets.map((row, j) => (
              <li key={j}>{describe(row, unit)}</li>
            ))}
          </ol>
        </div>
      ))}
    </details>
  );
}

export default function Progress({
  data,
  today,
}: {
  data: Data;
  today: string;
}) {
  const [limit, setLimit] = useState(10);
  const days = streak(data, today);
  const workouts = data.history.map((log) => ({
    log,
    exercises: completed(log),
  }));
  const month = workouts.filter(({ log }) =>
    log.date.startsWith(today.slice(0, 7)),
  );
  const sets = month.reduce(
    (count, { exercises }) =>
      count + exercises.reduce((n, e) => n + e.sets.length, 0),
    0,
  );

  return (
    <div className={styles.progress}>
      <h1>Progress</h1>
      <section className={`card ${styles.overview}`}>
        <div className="eyebrow">
          <Flame size={18} aria-hidden />
          Current streak
        </div>
        <strong>
          {days} {days === 1 ? "day" : "days"}
        </strong>
        <p>Scheduled rest days keep your streak intact.</p>
        <div className={styles.stats}>
          <div>
            <Dumbbell size={18} aria-hidden />
            <b>{month.length}</b>
            <small>Workouts</small>
          </div>
          <div>
            <TrendingUp size={18} aria-hidden />
            <b>{sets}</b>
            <small>Sets</small>
          </div>
          <span>This month</span>
        </div>
      </section>
      <Trends workouts={workouts} />
      <section className={styles.section}>
        <h2>Workout history</h2>
        {!workouts.length && (
          <div className={`card ${styles.empty}`}>
            <Dumbbell size={30} aria-hidden />
            <strong>No workouts yet</strong>
            <p>
              Finish a workout to see your sets and track exercise trends here.
            </p>
          </div>
        )}
        {workouts.slice(0, limit).map((workout) => (
          <Entry key={workout.log.id} {...workout} />
        ))}
        {workouts.length > limit && (
          <button className="secondary" onClick={() => setLimit(limit + 10)}>
            Show more workouts
          </button>
        )}
      </section>
    </div>
  );
}
