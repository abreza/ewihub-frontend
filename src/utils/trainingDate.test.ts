import { strict as assert } from "node:assert";
import { test } from "node:test";
import { formatTrainingDate } from "./trainingDate";

test("LMS, ISO and legacy dates display the same day first in reports and the timeline", () => {
  for (const input of ["12/22/2026", "2026-12-22", "2026 December 22", "22 December 2026"]) {
    assert.equal(formatTrainingDate(input), "22 December 2026");
  }
  assert.equal(formatTrainingDate("3/4/2026"), "4 March 2026");
  assert.equal(formatTrainingDate("2026 March 04"), "4 March 2026");
  assert.equal(formatTrainingDate("02/29/2024"), "29 February 2024");
});

test("ISO timestamps keep the calendar day written by the source", () => {
  assert.equal(formatTrainingDate("2026-12-21T00:30:00+03:30"), "21 December 2026");
  assert.equal(formatTrainingDate("2026-12-21T23:30:00-08:00"), "21 December 2026");
});

test("missing values use a dash and malformed dates never roll into another day", () => {
  for (const input of [undefined, null, "", "  "]) {
    assert.equal(formatTrainingDate(input), "-");
  }
  for (const input of [
    "Unknown", "2/29/2026", "13/10/2026", "2026-04-31", "2026-04-03Tbad",
    "2026 February 29", "2026 Unknown 22",
  ]) {
    assert.equal(formatTrainingDate(input), input);
  }
});
