import { test } from "node:test";
import assert from "node:assert/strict";
import { initial } from "./training";
import { ready, remaining, advance, timerKey } from "./timer";
import { backupSchema } from "./backup";
const data = initial("2027-01-05");
const gym = data.plan.routines[0];
test("running timer tracks elapsed wall time through backup and pause", () => {
  const timer = { ...ready(data, gym), deadline: 55000 };
  const restored = backupSchema.parse({ ...data, timer }).timer!;
  assert.equal(remaining(restored, 18000), 37000);
  assert.equal(remaining(restored, 61000), 0);
  assert.equal(
    remaining({ ...timer, deadline: null, remaining: 37000 }, 61000),
    37000,
  );
});
test("durations are per exercise and separate from rest, no automatic start", () => {
  const custom = {
    ...data,
    durations: { [timerKey(gym, gym.exercises[0], false)]: 12 },
  };
  const first = ready(custom, gym);
  assert.equal(first.remaining, 12000);
  const rest = advance(custom, first)!;
  assert.equal(rest.remaining, 120000);
  assert.equal(rest.deadline, null);
  assert.equal(advance(custom, rest)?.set, 1);
  assert.equal(advance(custom, ready(custom, gym, 0, 2))?.index, 1);
  assert.equal(ready(custom, gym, 4).remaining, 30000);
  assert.equal(advance(custom, ready(custom, gym, 5))?.rest, false);
  assert.equal(advance(custom, ready(custom, gym, 10, 1)), null);
});
