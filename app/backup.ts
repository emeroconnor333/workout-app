import { z } from "zod";
const text = z.string().trim().min(1);
const exercise = z.object({
  id: text,
  name: text,
  sets: z.int().min(1).max(20),
  rest: z.int().min(0).max(900),
  reps: text,
  unit: z.enum(["reps", "seconds", "km"]).optional(),
  note: z.string().optional(),
});
function unique(items: { id: string }[]) {
  return new Set(items.map((i) => i.id)).size === items.length;
}
const routine = z.object({
  id: text,
  name: text,
  minutes: z.int().min(1).max(999).optional(),
  description: z.string().optional(),
  exercises: z.array(exercise).min(1).refine(unique),
});
export const planSchema = z
  .strictObject({
    routines: z.array(routine).refine(unique),
    days: z.array(text.nullable()).length(7),
  })
  .refine((plan) =>
    plan.days.every(
      (id) => id === null || plan.routines.some((r) => r.id === id),
    ),
  );
const session = z
  .object({
    id: text,
    routine,
    started: z.int().nonnegative(),
    index: z.int().nonnegative(),
    restUntil: z.int().nonnegative(),
    rows: z.array(
      z.array(
        z.object({ weight: z.string(), reps: z.string(), done: z.boolean() }),
      ),
    ),
  })
  .refine(
    (s) =>
      s.index < s.routine.exercises.length &&
      s.rows.length === s.routine.exercises.length &&
      s.rows.every((row, i) => row.length === s.routine.exercises[i].sets),
  );
export const backupSchema = z.object({
  timer: z
    .object({
      routine,
      index: z.int().nonnegative(),
      set: z.int().nonnegative(),
      rest: z.boolean(),
      remaining: z.int().min(0).max(5999000),
      deadline: z.int().nonnegative().nullable(),
    })
    .refine((t) => {
      const e = t.routine.exercises[t.index];
      return e && t.set < e.sets && (!t.rest || e.rest > 0);
    })
    .optional(),
  durations: z.record(z.string(), z.int().min(1).max(5999)).optional(),
  plan: planSchema,
  sample: z.boolean(),
  session: session.nullable(),
  history: z.array(
    z.union([
      session.safeExtend({ finished: z.int(), date: z.iso.date() }),
      z.object({
        kind: z.literal("attendance"),
        id: text,
        routine,
        finished: z.int(),
        date: z.iso.date(),
      }),
    ]),
  ),
  schedules: z
    .array(
      z.object({ from: z.iso.date(), days: z.array(z.boolean()).length(7) }),
    )
    .min(1),
});
