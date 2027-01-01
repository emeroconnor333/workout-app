import { test } from "node:test";
import assert from "node:assert/strict";
import type { Data, Schedule } from "./model";
import { streak } from "./streak";

const mwf = {
  from: "2026-01-01",
  days: [true, false, true, false, true, false, false],
};

function fixture(dates: string[], schedules: Schedule[] = [mwf]): Data {
  return {
    schedules,
    sample: false,
    session: null,
    plan: { routines: [], days: Array(7).fill(null) },
    history: dates.map((date, i) => ({
      id: String(i),
      date,
      started: 0,
      finished: 0,
      rows: [],
      index: 0,
      restUntil: 0,
      routine: { id: "full", name: "Full body", exercises: [] },
    })),
  };
}

test("no completed sessions means no streak", () => {
  assert.equal(streak(fixture([]), "2026-03-09"), 0);
});

test("rest weekend and an unfinished Monday preserve the streak", () => {
  const data = fixture(["2026-03-06", "2026-03-04"]);
  assert.equal(streak(data, "2026-03-09"), 2);
  assert.equal(streak(data, "2026-03-10"), 0);
});

test("count today and bonus days once, stopping at the missed Wednesday", () => {
  const data = fixture([
    "2026-03-09",
    "2026-03-09",
    "2026-03-08",
    "2026-03-06",
    "2026-03-02",
  ]);
  assert.equal(streak(data, "2026-03-09"), 3);
});

test("schedule changes apply from their effective date, not retroactively", () => {
  const data = fixture(
    ["2026-03-06", "2026-03-04"],
    [
      mwf,
      {
        from: "2026-03-07",
        days: [false, true, false, true, false, false, false],
      },
    ],
  );
  assert.equal(streak(data, "2026-03-10"), 2);
  assert.equal(streak(data, "2026-03-11"), 0);
});

test("without a schedule, count distinct days through today only", () => {
  assert.equal(
    streak(
      fixture(["2027-01-02", "2026-12-31", "2026-11-15"], []),
      "2027-01-01",
    ),
    2,
  );
});
