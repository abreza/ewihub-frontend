import type { DiscomfortRo, IssuesRo } from "../lib/redux/api/generatedApi";

export function buildIssues(issues?: IssuesRo | null, discomforts?: DiscomfortRo[] | null) {
  if (!issues) return "No issues";

  // Storyline puts the workstation findings after the ratings already shown in Discomforts.
  const raw = issues.raw?.trim() || "";
  const lines = raw.split(/[,\n]/).map((line) => line.trim());
  const ratings = discomforts ?? [];
  const repeatsRatings = /^Discomfort areas:/i.test(raw) && ratings.length > 0 &&
    ratings.every(({ area, severity }, index) => {
      const rating = lines[index]?.replace(/^Discomfort areas:/i, "").replace(/\s/g, "");
      return rating?.toLowerCase() === `${area}:${severity}`.replace(/\s/g, "").toLowerCase();
    });
  const findings = repeatsRatings ? lines.slice(ratings.length).join("\n").trim() : raw;
  const details = [
    ...(issues.recommendations ?? []),
    ...(issues.actionItems ?? []),
    ...(issues.suggestions ?? []),
    ...(issues.other ?? []),
  ].map((text) => text?.trim()).filter(Boolean);

  const parts = new Set(details.filter((text) => !findings.includes(text)));
  if (findings && !(details.length && /^(?:-|no issues?)$/i.test(findings))) parts.add(findings);
  return [...parts].join("\n") || "No issues";
}
