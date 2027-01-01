"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Lightbulb,
  Timer,
  Trash2,
} from "lucide-react";
import type { Log, Row, Session } from "./model";
import styles from "./Logger.module.css";

type Props = {
  session: Session;
  history: Log[];
  onChange: (s: Session) => void;
  onFinish: (s: Session) => void;
  onDiscard: () => void;
  onBack: () => void;
};

function previousSets(history: Log[], name: string) {
  const key = name.trim().toLowerCase();
  for (const log of history) {
    const index = log.routine.exercises.findIndex(
      (exercise, i) =>
        exercise.name.trim().toLowerCase() === key &&
        log.rows[i].some((row) => row.done),
    );
    if (index >= 0) return log.rows[index].filter((row) => row.done);
  }
  return [];
}

function RestTimer({
  until,
  update,
}: {
  until: number;
  update: (until: number) => void;
}) {
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= until) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [until]);

  return (
    <div className={styles.rest}>
      <Timer size={21} />
      <strong role="timer">
        {seconds
          ? `Rest ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
          : "Rest over"}
      </strong>
      {seconds > 0 && (
        <button onClick={() => update(until + 30000)}>+30s</button>
      )}
      <button onClick={() => update(0)}>{seconds ? "Skip" : "OK"}</button>
    </div>
  );
}

export default function Logger({
  session,
  history,
  onBack,
  onChange,
  onFinish,
  onDiscard,
}: Props) {
  const { routine, index, rows } = session;
  const exercise = routine.exercises[index];
  const previous = previousSets(history, exercise.name);
  const total = rows.flat().length;
  const completed = rows.flat().filter((row) => row.done).length;
  const dialog = useRef<HTMLDialogElement>(null);
  const [discard, setDiscard] = useState(false);
  const [error, setError] = useState<number | null>(null);

  function confirm(discarding: boolean) {
    setDiscard(discarding);
    dialog.current?.showModal();
  }

  function go(to: number) {
    setError(null);
    onChange({ ...session, index: to });
    window.scrollTo(0, 0);
  }

  function changeRow(
    i: number,
    patch: Partial<Row>,
    restUntil = session.restUntil,
  ) {
    setError(null);
    const next = rows.slice();
    next[index] = rows[index].slice();
    next[index][i] = { ...rows[index][i], ...patch };
    onChange({ ...session, rows: next, restUntil });
  }

  function toggle(i: number, row: Row) {
    if (row.done) {
      changeRow(i, { done: false }, 0);
    } else if (!Number(row.reps)) {
      setError(i);
      document.getElementById(`reps-${i}`)?.focus();
    } else {
      const rest = completed + 1 < total && exercise.rest > 0;
      changeRow(
        i,
        {
          done: true,
          weight: Number(row.weight) ? String(Number(row.weight)) : "",
          reps: String(Number(row.reps)),
        },
        rest ? Date.now() + exercise.rest * 1000 : 0,
      );
    }
  }

  return (
    <div className={styles.logger}>
      <header className={styles.header}>
        <button className="icon" aria-label="Back to Today" onClick={onBack}>
          <ArrowLeft />
        </button>
        <div>
          <strong>{routine.name}</strong>
          <div className="muted">
            {completed} of {total} sets logged
          </div>
        </div>
        <button
          className={styles.finish}
          disabled={!completed}
          onClick={() => confirm(false)}
        >
          Finish
        </button>
      </header>
      <div className={styles.progress} aria-hidden="true">
        {rows.map((sets, i) => (
          <div key={i} className={i === index ? styles.current : undefined}>
            <span
              style={{
                width:
                  (100 * sets.filter((row) => row.done).length) / sets.length +
                  "%",
              }}
            />
          </div>
        ))}
      </div>
      <div aria-live="polite">
        <div className="eyebrow">
          Exercise {index + 1} / {rows.length}
        </div>
        <h1>{exercise.name}</h1>
        <div className={styles.target}>
          <strong>
            {exercise.sets} sets × {exercise.reps} reps
          </strong>
          <span>
            <Timer size={16} />
            {exercise.rest}s rest
          </span>
        </div>
        {exercise.note && <p className="muted">{exercise.note}</p>}
      </div>

      <section className={`card ${styles.card}`} aria-label="Log sets">
        <div className={`${styles.row} ${styles.labels}`}>
          <span>Set</span>
          <span>Previous</span>
          <span>kg</span>
          <span>Reps</span>
          <span>Done</span>
        </div>
        {rows[index].map((row, i) => {
          const last = previous[i];
          return (
            <div key={i}>
              <div className={styles.row} data-done={row.done}>
                <strong>{i + 1}</strong>
                <span>
                  {last ? `${last.weight || "BW"} × ${last.reps}` : "—"}
                </span>
                <input
                  aria-label={`Set ${i + 1} weight in kg`}
                  inputMode="decimal"
                  placeholder="BW"
                  readOnly={row.done}
                  value={row.weight}
                  onChange={(event) => {
                    const weight = event.target.value
                      .replace(",", ".")
                      .replace(/^\./, "0.");
                    if (/^\d{0,4}(\.\d{0,3})?$/.test(weight))
                      changeRow(i, { weight });
                  }}
                />
                <input
                  aria-label={`Set ${i + 1} reps`}
                  id={`reps-${i}`}
                  aria-invalid={error === i}
                  inputMode="numeric"
                  placeholder="–"
                  readOnly={row.done}
                  value={row.reps}
                  onChange={(event) => {
                    const reps = event.target.value;
                    if (/^\d{0,4}$/.test(reps)) changeRow(i, { reps });
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !row.done) {
                      event.currentTarget.blur();
                      toggle(i, row);
                    }
                  }}
                />
                <button
                  aria-label={`Complete set ${i + 1}`}
                  aria-pressed={row.done}
                  onClick={() => toggle(i, row)}
                >
                  <Check size={21} strokeWidth={3} />
                </button>
              </div>
              {error === i && (
                <div role="alert" className={styles.error}>
                  Enter at least 1 rep to log this set.
                </div>
              )}
            </div>
          );
        })}
        <div className={styles.hint}>Leave kg blank for bodyweight (BW).</div>
      </section>

      <div className={styles.navigation}>
        <button
          className="secondary"
          aria-label="Previous exercise"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft />
        </button>
        {index < rows.length - 1 && completed < total ? (
          <button className="primary" onClick={() => go(index + 1)}>
            Next exercise <ArrowRight size={20} />
          </button>
        ) : (
          <button
            className="primary"
            disabled={!completed}
            onClick={() => confirm(false)}
          >
            Finish workout <Check size={20} />
          </button>
        )}
      </div>
      <div className={styles.tip}>
        <Lightbulb size={19} />
        {previous.length
          ? "Aim for clean reps first. Once every set feels controlled at the top of your range, try the smallest weight increase next time."
          : "Start light. Choose a weight that leaves you able to do two more clean reps at the end of each set."}
      </div>
      <button className={styles.discard} onClick={() => confirm(true)}>
        <Trash2 size={16} />
        Discard workout
      </button>
      {session.restUntil > 0 && (
        <RestTimer
          key={session.restUntil}
          until={session.restUntil}
          update={(restUntil) => onChange({ ...session, restUntil })}
        />
      )}

      <dialog
        className={styles.dialog}
        ref={dialog}
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title">
          {discard
            ? "Discard workout?"
            : completed === total
              ? "Finish workout?"
              : "Finish early?"}
        </h2>
        <p className="muted">
          {discard
            ? "All entries for this workout will be lost. You can’t undo this."
            : `Save ${completed} of ${total} sets to your history?${completed < total ? " Unchecked sets won’t be saved." : ""}`}
        </p>
        <button className="secondary" onClick={() => dialog.current?.close()}>
          Keep training
        </button>
        <button
          className={discard ? styles.danger : "primary"}
          onClick={() => {
            dialog.current?.close();
            if (discard) onDiscard();
            else
              onFinish({
                ...session,
                restUntil: 0,
                rows: rows.map((sets) =>
                  sets.map((row) =>
                    row.done ? row : { done: false, reps: "", weight: "" },
                  ),
                ),
              });
          }}
        >
          {discard ? "Discard workout" : "Save workout"}
        </button>
      </dialog>
    </div>
  );
}
