/**
 * Formats a trip's date range for display on trip cards.
 *
 *   same day        → "Mar 3, 2026"
 *   same month      → "Mar 3 – 10, 2026"
 *   same year       → "Mar 28 – Apr 4, 2026"
 *   different years → "Dec 28, 2025 – Jan 4, 2026"
 *
 * Trip dates are calendar days, not moments in time, so we format in UTC.
 * Otherwise a date saved as midnight UTC could show as the previous day
 * for someone in the US.
 */
export function formatTripDates(start: Date, end: Date): string {
  if (end < start) {
    throw new RangeError("Trip end date must be on or after the start date");
  }

  const month = (d: Date) =>
    d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const day = (d: Date) => d.getUTCDate();
  const year = (d: Date) => d.getUTCFullYear();

  const sameYear = year(start) === year(end);
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();
  const sameDay = sameMonth && day(start) === day(end);

  if (sameDay) return `${month(start)} ${day(start)}, ${year(start)}`;
  if (sameMonth)
    return `${month(start)} ${day(start)} – ${day(end)}, ${year(end)}`;
  if (sameYear)
    return `${month(start)} ${day(start)} – ${month(end)} ${day(end)}, ${year(end)}`;
  return `${month(start)} ${day(start)}, ${year(start)} – ${month(end)} ${day(end)}, ${year(end)}`;
}
