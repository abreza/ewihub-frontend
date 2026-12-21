const monthName = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" });

export function formatTrainingDate(raw?: string | null): string {
  const value = raw?.trim();
  if (!value) return "-";

  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  const iso = us ? `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}` : value;
  if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(iso) || !Number.isFinite(Date.parse(iso))) return value;

  // Training dates are calendar days. Keep the written day regardless of the timestamp offset.
  const day = iso.slice(0, 10);
  const date = new Date(day);
  if (date.toISOString().slice(0, 10) !== day) return value;
  return `${date.getUTCFullYear()} ${monthName.format(date)} ${date.getUTCDate()}`;
}
