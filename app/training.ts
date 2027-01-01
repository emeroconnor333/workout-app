import type { Data, Plan, Routine, Session } from "./model";
import { dateKey } from "./model";

function routine(
  id: string,
  name: string,
  items: [string, string, string][],
): Routine {
  return {
    id,
    name,
    exercises: items.map(([name, reps, note], i) => ({
      id: id + i,
      name,
      sets: i < 3 ? 3 : 2,
      reps,
      note,
      rest: i < 3 ? 120 : 75,
    })),
  };
}
const plan: Plan = {
  days: ["a", null, "b", null, "c", null, null],
  routines: [
    routine("a", "Full body A", [
      [
        "Goblet squat",
        "8–10",
        "Keep the weight close and knees tracking over toes.",
      ],
      [
        "Dumbbell bench press",
        "8–12",
        "Plant your feet and lower with control.",
      ],
      ["Seated cable row", "8–12", "Pull elbows back without rocking."],
      ["Hip thrust", "10–12", "Pause at the top without arching your back."],
      ["Dead bug", "8–10", "Reps per side. Keep your lower back supported."],
    ]),
    routine("b", "Full body B", [
      ["Romanian deadlift", "8–10", "Push hips back, keeping weights close."],
      ["Lat pulldown", "8–12", "Pull towards your upper chest."],
      ["Dumbbell shoulder press", "8–12", "Keep ribs down and press smoothly."],
      ["Reverse lunge", "8–10", "Reps per side. Step back with control."],
      ["Pallof press", "10–12", "Reps per side. Resist rotation."],
    ]),
    routine("c", "Full body C", [
      ["Leg press", "8–12", "Keep hips against the pad and lower slowly."],
      [
        "Incline dumbbell press",
        "8–12",
        "Use a low incline and keep wrists over elbows.",
      ],
      ["Seated cable row", "8–12", "Keep shoulders away from ears."],
      ["Leg curl", "10–15", "Control the return."],
      ["Standing calf raise", "12–15", "Pause at the top, then lower slowly."],
    ]),
  ],
};
export function initial(today: string): Data {
  return {
    sample: true,
    plan,
    history: [],
    session: null,
    schedules: [{ from: today, days: plan.days.map(Boolean) }],
  };
}
export function replacePlan(data: Data, plan: Plan, today: string): Data {
  const schedules = data.schedules.filter((s) => s.from < today);
  return {
    ...data,
    plan,
    sample: false,
    schedules: [...schedules, { from: today, days: plan.days.map(Boolean) }],
  };
}
export function start(routine: Routine): Session {
  return {
    id:
      crypto.randomUUID?.() ??
      crypto.getRandomValues(new Uint32Array(4)).join("-"),
    routine,
    started: Date.now(),
    index: 0,
    restUntil: 0,
    rows: routine.exercises.map((e) =>
      Array.from({ length: e.sets }, () => ({
        weight: "",
        reps: "",
        done: false,
      })),
    ),
  };
}
export function shift(key: string, offset: number) {
  const day = new Date(key + "T12:00:00");
  day.setDate(day.getDate() + offset);
  return dateKey(day);
}
export function weekday(key: string) {
  return (new Date(key + "T12:00:00").getDay() + 6) % 7;
}
export function nextRoutine(plan: Plan, day: string, completed: boolean) {
  for (let offset = Number(completed); offset <= 7; offset++) {
    const routine = plan.routines.find(
      (r) => r.id === plan.days[(weekday(day) + offset) % 7],
    );
    if (routine) return { routine, day: shift(day, offset) };
  }
}
