import { strict as assert } from "node:assert";
import { test } from "node:test";
import { formatTrainingDate } from "./trainingDate";

test("LMS and ISO dates match the legacy training day used in the timeline", () => {
  for (const input of ["12/21/2026", "2026-12-21", "2026 December 21"]) {
    assert.equal(formatTrainingDate(input), "2026 December 21");
  }
  assert.equal(formatTrainingDate("3/4/2026"), "2026 March 4");
  assert.equal(formatTrainingDate("02/29/2024"), "2024 February 29");
});

test("ISO timestamps keep the calendar day written by the source", () => {
  assert.equal(formatTrainingDate("2026-12-21T00:30:00+03:30"), "2026 December 21");
  assert.equal(formatTrainingDate("2026-12-21T23:30:00-08:00"), "2026 December 21");
});

test("missing values use a dash and malformed dates never roll into another day", () => {
  for (const input of [undefined, null, "", "  "]) {
    assert.equal(formatTrainingDate(input), "-");
  }
  for (const input of ["Unknown", "2/29/2026", "13/10/2026", "2026-04-31", "2026-04-03Tbad"]) {
    assert.equal(formatTrainingDate(input), input);
  }
});
