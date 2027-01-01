"use client";

import { useState } from "react";
import { CalendarCheck, Check, Flame } from "lucide-react";
import type { Data } from "./model";
import { streak } from "./streak";
import styles from "./Progress.module.css";

const dateLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default function Progress({
  data,
  today,
  onUndo,
}: {
  data: Data;
  today: string;
  onUndo: (id: string) => void;
}) {
  const [limit, setLimit] = useState(10);
  const days = streak(data, today);
  const month = today.slice(0, 7);
  const count = data.history.filter(({ date }) =>
    date.startsWith(month),
  ).length;
  const workouts = [...data.history].sort((a, b) => b.finished - a.finished);

  return (
    <div className={styles.progress}>
      <h1>Progress</h1>
      <section className={`card ${styles.overview}`} aria-label="Attendance">
        <div>
          <span className="eyebrow">
            <Flame size={17} aria-hidden />
            Current streak
          </span>
          <strong>
            {days} {days === 1 ? "day" : "days"}
          </strong>
        </div>
        <div>
          <span className="eyebrow">
            <CalendarCheck size={17} aria-hidden />
            This month
          </span>
          <strong>
            {count} {count === 1 ? "workout" : "workouts"}
          </strong>
        </div>
        <p>Scheduled rest days keep your streak intact.</p>
      </section>

      <section className={styles.history}>
        <h2>Workout history</h2>
        {workouts.length === 0 ? (
          <div className={`card ${styles.empty}`}>
            <strong>No workouts yet</strong>
            <p>Mark a workout as done to see it here.</p>
          </div>
        ) : (
          <ul className="card">
            {workouts.slice(0, limit).map(({ id, date, routine }) => (
              <li key={id}>
                <span className={styles.check}>
                  <Check size={18} aria-hidden />
                </span>
                <div>
                  <strong>{routine.name}</strong>
                  <time dateTime={date}>
                    {date === today && "Today · "}
                    {dateLabel.format(new Date(date + "T12:00:00"))}
                  </time>
                </div>
                {date === today && (
                  <button
                    className={styles.undo}
                    aria-label={`Undo ${routine.name} completion`}
                    onClick={() => onUndo(id)}
                  >
                    Undo
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {workouts.length > limit && (
          <button className="secondary" onClick={() => setLimit(limit + 10)}>
            Show more workouts
          </button>
        )}
      </section>
    </div>
  );
}
