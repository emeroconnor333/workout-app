import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, nextRoutine, replacePlan, start } from "./training";
import { backupSchema, planSchema } from "./backup";
const monday = "2026-03-02";
const data = initial(monday);
test("a completed workout advances past rest to the next planned day", () => {
  assert.equal(nextRoutine(data.plan, monday, false)?.day, monday);
  assert.equal(nextRoutine(data.plan, monday, true)?.day, "2026-03-04");
  assert.equal(nextRoutine(data.plan, "2026-03-08", false)?.day, "2026-03-09");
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
