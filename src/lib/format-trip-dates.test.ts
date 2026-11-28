import { describe, expect, it } from "vitest";
import { formatTripDates } from "@/lib/format-trip-dates";

// Helper so tests read like calendar dates. Month is 1-based here (unlike JS Dates).
const d = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day));

describe("formatTripDates", () => {
  it("shows a single date for a one-day trip", () => {
    expect(formatTripDates(d(2026, 3, 3), d(2026, 3, 3))).toBe("Mar 3, 2026");
  });

  it("collapses the month when the trip stays within one month", () => {
    expect(formatTripDates(d(2026, 3, 3), d(2026, 3, 10))).toBe(
      "Mar 3 – 10, 2026",
    );
  });

  it("shows both months when the trip crosses a month", () => {
    expect(formatTripDates(d(2026, 3, 28), d(2026, 4, 4))).toBe(
      "Mar 28 – Apr 4, 2026",
    );
  });

  it("shows both years when the trip crosses New Year", () => {
    expect(formatTripDates(d(2025, 12, 28), d(2026, 1, 4))).toBe(
      "Dec 28, 2025 – Jan 4, 2026",
    );
  });

  it("does not treat the same month in different years as the same month", () => {
    expect(formatTripDates(d(2025, 3, 1), d(2026, 3, 5))).toBe(
      "Mar 1, 2025 – Mar 5, 2026",
    );
  });

  it("rejects an end date before the start date", () => {
    expect(() => formatTripDates(d(2026, 3, 10), d(2026, 3, 3))).toThrow(
      RangeError,
    );
  });
});
