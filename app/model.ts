export type Exercise = {
  id: string;
  name: string;
  sets: number;
  unit?: "reps" | "seconds" | "km";
  reps: string;
  rest: number;
  note?: string;
};
export type Routine = {
  id: string;
  name: string;
  minutes?: number;
  description?: string;
  exercises: Exercise[];
};
export type Plan = { routines: Routine[]; days: (string | null)[] }; // Monday first, routine IDs
export type Row = { weight: string; reps: string; done: boolean };
export type Session = {
  id: string;
  routine: Routine;
  started: number;
  rows: Row[][];
  restUntil: number;
  index: number;
};
export type Log = Session & { finished: number; date: string };
export type Completion = {
  kind: "attendance";
  id: string;
  routine: Routine;
  finished: number;
  date: string;
};
export type Schedule = { from: string; days: boolean[] };
export type Timer = {
  routine: Routine;
  index: number;
  set: number;
  rest: boolean;
  remaining: number;
  deadline: number | null;
};
export type Data = {
  timer?: Timer;
  durations?: Record<string, number>;
  plan: Plan;
  schedules: Schedule[];
  history: (Log | Completion)[];
  session: Session | null;
  sample: boolean;
};
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
