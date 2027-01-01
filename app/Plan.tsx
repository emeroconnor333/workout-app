"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  ChevronDown,
  Dumbbell,
  Moon,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { Exercise, Plan, Routine } from "./model";
import styles from "./Plan.module.css";

type Props = {
  plan: Plan;
  onSave: (plan: Plan) => void;
  completed: { id: string; routine: Routine }[];
  activeId?: string;
  onStart: (routine: Routine) => void;
  onDone: (routine: Routine) => void;
  onUndo: (id: string) => void;
  sample: boolean;
};

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function newId() {
  return (
    crypto.randomUUID?.() ??
    crypto.getRandomValues(new Uint32Array(4)).join("-")
  );
}

function newExercise(): Exercise {
  return { id: newId(), name: "", sets: 3, reps: "8–12", rest: 90 };
}

export default function PlanView({
  plan,
  onSave,
  completed,
  activeId,
  onStart,
  onDone,
  onUndo,
  sample,
}: Props) {
  const [editing, setEditing] = useState<Routine | null>(null);
  const { routines, days } = plan;
  const count = days.filter(Boolean).length;

  function schedule(day: number, routineId: string) {
    const next = [...days];
    next[day] = routineId || null;
    if (routineId === "run" && (day === 5 || day === 6)) {
      const other = day === 5 ? 6 : 5;
      if (next[other] === routineId) next[other] = null;
    }
    onSave({ routines, days: next });
  }

  function save(routine: Routine) {
    const next = routines.some((r) => r.id === routine.id)
      ? routines.map((r) => (r.id === routine.id ? routine : r))
      : [...routines, routine];
    onSave({ routines: next, days });
    setEditing(null);
  }

  function remove(routine: Routine) {
    if (
      !window.confirm(
        `Delete “${routine.name}”? Its scheduled days will become rest days. Your workout history will stay.`,
      )
    )
      return;
    onSave({
      routines: routines.filter((r) => r.id !== routine.id),
      days: days.map((id) => (id === routine.id ? null : id)),
    });
    setEditing(null);
  }

  return (
    <>
      <div className={styles.heading}>
        <h1>Plan</h1>
        {sample && <span className={styles.badge}>Sample plan</span>}
      </div>
      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>Weekly schedule</h2>
          <span className="muted">
            {count} {count === 1 ? "workout" : "workouts"}
          </span>
        </div>
        <div className={`card ${styles.week}`}>
          {weekdays.map((day, i) => (
            <label className={styles.day} key={day}>
              {days[i] ? (
                <Dumbbell size={18} color="var(--accent)" />
              ) : (
                <Moon size={17} color="var(--muted)" />
              )}
              {day}
              <select
                aria-label={day}
                value={days[i] ?? ""}
                disabled={!routines.length}
                onChange={(event) => schedule(i, event.target.value)}
              >
                <option value="">Rest</option>
                {routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <ChevronDown className={styles.chevron} size={16} />
            </label>
          ))}
        </div>
      </section>
      <section className={styles.section}>
        <div className={styles.heading}>
          <h2>Routines</h2>
          <button
            className={styles.add}
            onClick={() =>
              setEditing({ id: newId(), name: "", exercises: [newExercise()] })
            }
          >
            <Plus size={18} /> Add routine
          </button>
        </div>
        {!routines.length && (
          <p className="muted">Add a routine to schedule your first workout.</p>
        )}
        {routines.map((r) => {
          const done = completed.find((entry) => entry.routine.id === r.id);
          return (
            <article key={r.id} className={`card ${styles.routine}`}>
              <div className={styles.heading}>
                <h3>{r.name}</h3>
                {r.minutes && (
                  <span className={styles.duration}>{r.minutes} min</span>
                )}
                <button
                  className="icon"
                  aria-label={`Edit ${r.name}`}
                  onClick={() => setEditing(r)}
                >
                  <Pencil size={18} />
                </button>
              </div>
              {r.description && (
                <p className={styles.instructions}>{r.description}</p>
              )}
              <ul>
                {r.exercises.map((ex) => (
                  <li key={ex.id}>
                    <span>
                      {ex.name}
                      {ex.note && <small>{ex.note}</small>}
                    </span>
                    <span>
                      {ex.sets > 1 && `${ex.sets} × `}
                      {ex.reps}{" "}
                      {ex.unit === "seconds" ? "sec" : (ex.unit ?? "reps")}
                      {ex.rest > 0 && <small>{ex.rest} sec rest</small>}
                    </span>
                  </li>
                ))}
              </ul>
              {!done && r.id === "gym" && (
                <button
                  className="secondary guide-start"
                  onClick={() => onStart(r)}
                >
                  {activeId === r.id ? "Resume workout" : "Start workout"}
                </button>
              )}
              {done ? (
                <div className={styles.done}>
                  <span role="status">
                    <Check size={18} /> Done today
                  </span>
                  <button
                    className="secondary"
                    aria-label={`Undo ${r.name}`}
                    onClick={() => onUndo(done.id)}
                  >
                    Undo
                  </button>
                </div>
              ) : (
                <button
                  className="primary"
                  aria-label={`Mark ${r.name} as done`}
                  onClick={() => onDone(r)}
                >
                  <Check size={19} /> Mark as done
                </button>
              )}
            </article>
          );
        })}
      </section>
      {editing && (
        <RoutineEditor
          routine={editing}
          onSave={save}
          onCancel={() => setEditing(null)}
          onDelete={
            routines.some((r) => r.id === editing.id)
              ? () => remove(editing)
              : undefined
          }
        />
      )}
    </>
  );
}

function RoutineEditor({
  routine,
  onSave,
  onCancel,
  onDelete,
}: {
  routine: Routine;
  onSave: (routine: Routine) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [exercises, setExercises] = useState(routine.exercises);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key)).trim();
    onSave({
      id: routine.id,
      name: field("routine"),
      minutes: Number(field("minutes")) || undefined,
      description: field("description") || undefined,
      exercises: exercises.map(({ id }, i) => ({
        id,
        name: field("name" + i),
        sets: Number(field("sets" + i)),
        reps: field("reps" + i),
        unit: field("unit" + i) as Exercise["unit"],
        rest: Number(field("rest" + i)),
        note: field("note" + i),
      })),
    });
  }

  return (
    <dialog
      className={styles.editor}
      ref={dialog}
      onCancel={onCancel}
      aria-labelledby="editor-title"
    >
      <form onSubmit={submit}>
        <div className={styles.heading}>
          <h2 id="editor-title">{onDelete ? "Edit routine" : "New routine"}</h2>
          <button
            type="button"
            className="icon"
            aria-label="Cancel"
            onClick={onCancel}
          >
            <X size={21} />
          </button>
        </div>
        <div className={styles.fields}>
          <label>
            Routine name
            <input
              name="routine"
              defaultValue={routine.name}
              required
              pattern=".*\S.*"
              maxLength={60}
              placeholder="Upper body"
            />
          </label>
          <label className={styles.detail}>
            Duration in minutes (optional)
            <input
              name="minutes"
              defaultValue={routine.minutes}
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
            />
          </label>
          <label className={styles.detail}>
            Instructions (optional)
            <textarea
              name="description"
              defaultValue={routine.description}
              rows={3}
            />
          </label>
          {exercises.map((ex, i) => (
            <div className={styles.exercise} key={ex.id}>
              <div className={styles.heading}>
                <span className="eyebrow">Exercise {i + 1}</span>
                {exercises.length > 1 && (
                  <button
                    type="button"
                    className="icon"
                    aria-label={`Remove exercise ${i + 1}`}
                    onClick={() =>
                      setExercises(
                        exercises.filter((item) => item.id !== ex.id),
                      )
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
              <label>
                Name
                <input
                  name={"name" + i}
                  defaultValue={ex.name}
                  required
                  pattern=".*\S.*"
                  maxLength={80}
                  placeholder="Dumbbell press"
                />
              </label>
              <div className={styles.targets}>
                <label>
                  Sets
                  <input
                    name={"sets" + i}
                    defaultValue={ex.sets}
                    required
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={20}
                  />
                </label>
                <label>
                  Rest (sec)
                  <input
                    name={"rest" + i}
                    defaultValue={ex.rest || ""}
                    placeholder="None"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={900}
                  />
                </label>
                <label>
                  Target
                  <input
                    name={"reps" + i}
                    defaultValue={ex.reps}
                    required
                    pattern=".*\S.*"
                    maxLength={20}
                  />
                </label>
                <label>
                  Unit
                  <select name={"unit" + i} defaultValue={ex.unit ?? "reps"}>
                    <option value="reps">Reps</option>
                    <option value="seconds">Seconds</option>
                    <option value="km">km</option>
                  </select>
                </label>
              </div>
              <label>
                Note (optional)
                <input
                  name={"note" + i}
                  defaultValue={ex.note}
                  maxLength={200}
                  placeholder="Form cue or equipment"
                />
              </label>
            </div>
          ))}
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setExercises([...exercises, newExercise()]);
              requestAnimationFrame(() => {
                dialog.current
                  ?.querySelector<HTMLInputElement>(
                    `input[name="name${exercises.length}"]`,
                  )
                  ?.focus();
              });
            }}
          >
            <Plus size={18} /> Add exercise
          </button>
          {onDelete && (
            <button type="button" className={styles.remove} onClick={onDelete}>
              Delete routine
            </button>
          )}
        </div>
        <button className="primary" type="submit">
          Save routine
        </button>
      </form>
    </dialog>
  );
}
