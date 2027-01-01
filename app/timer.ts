import type { Data, Exercise, Routine, Timer } from "./model";

export function timerKey(routine: Routine, exercise: Exercise, rest: boolean) {
  return JSON.stringify([routine.id, exercise.id, rest]);
}
export function duration(
  data: Data,
  routine: Routine,
  index: number,
  rest = false,
) {
  const exercise = routine.exercises[index];
  const saved = data.durations?.[timerKey(routine, exercise, rest)];
  const prescribed =
    exercise.unit === "seconds" ? Number(exercise.reps.match(/\d+/)?.[0]) : 0;
  return saved ?? (rest ? exercise.rest : Math.min(prescribed || 45, 5999));
}
export function ready(
  data: Data,
  routine: Routine,
  index = 0,
  set = 0,
  rest = false,
): Timer {
  return {
    routine,
    index,
    set,
    rest,
    remaining: duration(data, routine, index, rest) * 1000,
    deadline: null,
  };
}
export function remaining(timer: Timer, now: number) {
  return timer.deadline === null
    ? timer.remaining
    : Math.max(0, timer.deadline - now);
}
export function advance(data: Data, timer: Timer): Timer | null {
  const { routine, index, set, rest } = timer;
  const e = routine.exercises[index];
  if (set + 1 < e.sets) {
    if (!rest && e.rest > 0) return ready(data, routine, index, set, true);
    return ready(data, routine, index, set + 1);
  }
  return index + 1 < routine.exercises.length
    ? ready(data, routine, index + 1)
    : null;
}
