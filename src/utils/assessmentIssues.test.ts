import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildIssues } from "./assessmentIssues";

test("an LMS suggestion does not hide the workstation problems in QuizDetail", () => {
  const text = buildIssues({
    raw: "Discomfort areas: Neck:4, Lower Back:8, Right Wrist:3, Work surface issue, desk too low (not adjustable)",
    suggestions: ["Assessment Recommended"],
  }, [
    { area: "Neck", severity: 4 },
    { area: "Lower Back", severity: 8 },
    { area: "Right Wrist", severity: 3 },
  ]);
  assert.doesNotMatch(text, /Discomfort areas/);
  assert.match(text, /Work surface issue/);
  assert.match(text, /desk too low \(not adjustable\)/);
  assert.match(text, /Assessment Recommended/);
});

test("legacy and empty issues remain readable", () => {
  assert.equal(buildIssues({ raw: "Raise desk", other: ["Raise desk"] }), "Raise desk");
  assert.equal(buildIssues({ recommendations: ["New chair"], actionItems: ["Raise monitor"] }), "New chair\nRaise monitor");
  assert.equal(buildIssues(null), "No issues");
});

test("preserves the original details when separate discomfort ratings are missing", () => {
  const raw = "Discomfort areas: Neck:4, Work surface issue";
  assert.equal(buildIssues({ raw }, null), raw);
});
