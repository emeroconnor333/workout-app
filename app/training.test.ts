import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  nextRoutine,
  replacePlan,
  start,
  upgradeStarter,
} from "./training";
import { backupSchema, planSchema } from "./backup";
const monday = "2026-03-02";
const data = initial(monday);
test("a completed workout advances past rest to the next planned day", () => {
  assert.equal(nextRoutine(data.plan, monday, false)?.day, "2026-03-03");
  assert.equal(nextRoutine(data.plan, "2026-03-03", true)?.day, "2026-03-05");
  assert.equal(nextRoutine(data.plan, "2026-03-08", false)?.day, "2026-03-10");
});
test("plan replacement retains active and historical snapshots", () => {
  const session = start(data.plan.routines[0]);
  const history = [{ ...session, date: monday, finished: Date.now() }];
  const next = replacePlan(
    { ...data, history, session },
    { days: Array(7).fill(null), routines: [] },
    "2026-03-03",
  );
  assert.equal(next.history, history);
  assert.equal(next.session, session);
  assert.deepEqual(backupSchema.parse(next), next);
  assert.equal(next.schedules.length, 2);
  assert.equal(nextRoutine(next.plan, monday, false), undefined);
});
test("reject dangling days, duplicate ids and invalid set counts", () => {
  const p = data.plan;
  assert.ok(
    !planSchema.safeParse({ ...p, days: Array(7).fill("missing") }).success,
  );
  assert.ok(
    !planSchema.safeParse({ ...p, routines: [...p.routines, p.routines[0]] })
      .success,
  );
  const broken = structuredClone(p);
  broken.routines[0].exercises[0].sets = 0;
  assert.ok(!planSchema.safeParse(broken).success);
});

test("gym includes timed cooldown; home is optional and the run occurs once", () => {
  const { plan } = data;
  assert.deepEqual(plan.days, [null, "gym", null, "gym", null, "run", null]);
  const [gym, home, run] = plan.routines;
  assert.equal(gym.exercises.length, 11);
  assert.ok(
    gym.exercises.slice(0, 5).every((e) => e.sets === 3 && e.rest === 120),
  );
  assert.equal(gym.exercises[4].unit, "seconds");
  assert.ok(
    gym.exercises
      .slice(5)
      .every((e) => e.unit === "seconds" && e.reps === "30" && e.sets === 2),
  );
  assert.ok(home.exercises.every((e) => e.sets === 3 && e.rest === 0));
  assert.equal(run.exercises[0].unit, "km");
  assert.deepEqual(backupSchema.parse(data), data);
});
test("only untouched legacy starters migrate; history, active workout and past schedules survive", () => {
  const legacy = {
    ...data,
    plan: {
      days: ["a", null, "b", null, "c", null, null],
      routines: ["a", "b", "c"].map((id) => ({ ...data.plan.routines[0], id })),
    },
  };
  const session = start(legacy.plan.routines[0]);
  const original = {
    ...legacy,
    session,
    history: [{ ...session, finished: Date.now(), date: monday }],
  };
  const updated = upgradeStarter(original, "2026-03-03");
  assert.equal(updated.plan, data.plan);
  assert.equal(updated.history, original.history);
  assert.equal(updated.session, session);
  assert.equal(updated.schedules[0], original.schedules[0]);
  assert.equal(upgradeStarter(updated, "2026-03-04"), updated);
  const custom = { ...original, sample: false };
  assert.equal(upgradeStarter(custom, "2026-03-03"), custom);
});
