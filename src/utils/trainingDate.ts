const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function isoDay(year: string, month: string, day: string): string {
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function formatTrainingDate(raw?: string | null): string {
  const value = raw?.trim();
  if (!value) return "-";

  let iso = value;
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  const legacy = /^(\d{4})\s+([a-z]+)\s+(\d{1,2})$/i.exec(value);
  if (us) {
    iso = isoDay(us[3], us[1], us[2]);
  } else if (legacy) {
    const month = months.findIndex(name => name.toLowerCase() === legacy[2].toLowerCase()) + 1;
    if (!month) return value;
    iso = isoDay(legacy[1], String(month), legacy[3]);
  }
  if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(iso) || !Number.isFinite(Date.parse(iso))) return value;

  // Training dates are calendar days. Keep the written day regardless of the timestamp offset.
  const day = iso.slice(0, 10);
  const date = new Date(day);
  if (date.toISOString().slice(0, 10) !== day) return value;
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
