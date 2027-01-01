import type { Data, Plan, Routine, Completion } from "./model";
import { dateKey } from "./model";

const stretches = [
  "Half-kneeling hip flexor",
  "Hamstring",
  "Figure four",
  "Calf",
  "Doorway chest",
  "Child’s pose",
];
const plan: Plan = {
  days: [null, "gym", null, "gym", null, "run", null],
  routines: [
    {
      id: "gym",
      name: "Gym session",
      minutes: 45,
      description:
        "After lifting · 8 minutes of stretching. Hold each stretch for 30 seconds twice per side.",
      exercises: [
        ...[
          "Goblet squat",
          "Romanian deadlift",
          "Dumbbell bench press",
          "Lat pulldown or seated row",
        ].map((name, i) => ({
          id: "lift-" + i,
          name,
          sets: 3,
          reps: "6–10",
          rest: 120,
        })),
        {
          id: "carry",
          name: "Farmer’s carry",
          sets: 3,
          reps: "30–40",
          unit: "seconds",
          rest: 120,
        },
        ...stretches.map((name, i) => ({
          id: "stretch-" + i,
          name,
          sets: 2,
          reps: "30",
          unit: "seconds" as const,
          rest: 0,
          note: "Hold for 30 seconds on each side.",
        })),
      ],
    },
    {
      id: "home",
      name: "Home backup",
      minutes: 20,
      description:
        "Instead of a gym session · 3 rounds. Do one set of each exercise per round, resting as needed.",
      exercises: [
        {
          id: "split",
          name: "Bulgarian split squat",
          sets: 3,
          reps: "8–15",
          rest: 0,
          note: "Each leg",
        },
        {
          id: "hinge",
          name: "Single-leg Romanian deadlift",
          sets: 3,
          reps: "10–15",
          rest: 0,
          note: "Each leg",
        },
        { id: "push", name: "Press-ups", sets: 3, reps: "6–12", rest: 0 },
        {
          id: "row",
          name: "One-arm row",
          sets: 3,
          reps: "15–25",
          rest: 0,
          note: "Each side",
        },
        {
          id: "press",
          name: "Overhead press",
          sets: 3,
          reps: "10–20",
          rest: 0,
        },
      ],
    },
    {
      id: "run",
      name: "Weekend run",
      description: "Run once this weekend. Choose Saturday or Sunday in Plan.",
      exercises: [
        {
          id: "distance",
          name: "Run",
          sets: 1,
          reps: "5",
          unit: "km",
          rest: 0,
          note: "Choose a comfortable pace.",
        },
      ],
    },
  ],
};

// The original app clears sample on any edit or plan import.
export function upgradeStarter(data: Data, today: string): Data {
  if (!data.sample) return data;
  const ids = data.plan.routines.map((r) => r.id).join(",");
  if (
    ids === "gym,home,run" &&
    data.plan.routines[0].description?.includes("Log one set")
  )
    return { ...data, plan };
  if (ids !== "a,b,c") return data;
  return { ...replacePlan(data, plan, today), sample: true };
}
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
export function markDone(data: Data, routine: Routine, now = new Date()): Data {
  const date = dateKey(now);
  if (
    data.history.some(
      (item) => item.date === date && item.routine.id === routine.id,
    )
  )
    return data;
  const entry: Completion = {
    kind: "attendance",
    id:
      crypto.randomUUID?.() ??
      crypto.getRandomValues(new Uint32Array(4)).join("-"),
    date,
    finished: now.getTime(),
    routine,
  };
  return { ...data, history: [entry, ...data.history] };
}
export function undoDone(data: Data, id: string, today: string): Data {
  return {
    ...data,
    history: data.history.filter(
      (item) => item.id !== id || item.date !== today,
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
