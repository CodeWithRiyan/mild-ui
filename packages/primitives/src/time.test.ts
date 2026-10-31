import { describe, expect, it } from "vitest";
import {
  clampTime,
  compareTimes,
  displayHour,
  formatIsoTime,
  parseIsoTime,
  periodLabels,
  periodOf,
  setPeriod,
  stepSegment,
  timeLabels,
  toTimeValue,
  typeDigit,
  usesHour12,
  jumpSegment,
  type TimeConfig,
  type TimeValue,
} from "./time";

const time = (hour: number, minute: number): TimeValue => ({ hour, minute });
const config24: TimeConfig = { hour12: false, minuteStep: 1 };
const config12: TimeConfig = { hour12: true, minuteStep: 1 };

describe("time values", () => {
  it("round-trips HH:mm text", () => {
    expect(formatIsoTime(time(9, 5))).toBe("09:05");
    expect(parseIsoTime("09:05")).toEqual(time(9, 5));
    expect(parseIsoTime("23:59")).toEqual(time(23, 59));
  });

  it("rejects text that is not a time", () => {
    expect(parseIsoTime("24:00")).toBeNull();
    expect(parseIsoTime("12:60")).toBeNull();
    expect(parseIsoTime("9:05")).toBeNull();
    expect(parseIsoTime("")).toBeNull();
  });

  it("reads the local time of a Date", () => {
    expect(toTimeValue(new Date(2024, 2, 9, 17, 45, 30))).toEqual(time(17, 45));
  });

  it("compares and clamps", () => {
    expect(compareTimes(time(9, 0), time(9, 1))).toBeLessThan(0);
    expect(compareTimes(time(10, 0), time(9, 59))).toBeGreaterThan(0);
    expect(compareTimes(time(9, 0), time(9, 0))).toBe(0);
    const bounds = { min: time(9, 0), max: time(17, 0) };
    expect(clampTime(time(8, 30), bounds.min, bounds.max)).toEqual(time(9, 0));
    expect(clampTime(time(18, 0), bounds.min, bounds.max)).toEqual(time(17, 0));
    expect(clampTime(time(12, 0), bounds.min, bounds.max)).toEqual(time(12, 0));
    expect(clampTime(time(12, 0), null, undefined)).toEqual(time(12, 0));
  });
});

describe("12-hour clock", () => {
  it("shows 12 for midnight and noon", () => {
    expect(displayHour(time(0, 0), true)).toBe(12);
    expect(displayHour(time(12, 0), true)).toBe(12);
    expect(displayHour(time(15, 0), true)).toBe(3);
    expect(displayHour(time(15, 0), false)).toBe(15);
  });

  it("knows the period and can switch it", () => {
    expect(periodOf(time(9, 0))).toBe("am");
    expect(periodOf(time(12, 0))).toBe("pm");
    expect(setPeriod(time(9, 30), "pm")).toEqual(time(21, 30));
    expect(setPeriod(time(21, 30), "am")).toEqual(time(9, 30));
    expect(setPeriod(time(9, 30), "am")).toEqual(time(9, 30));
  });

  it("detects the clock of a locale", () => {
    expect(usesHour12("en-US")).toBe(true);
    expect(usesHour12("id-ID")).toBe(false);
  });
});

describe("stepping a segment", () => {
  it("steps the hour and wraps over midnight in 24h", () => {
    expect(stepSegment(time(9, 30), "hour", 1, config24)).toEqual(time(10, 30));
    expect(stepSegment(time(23, 30), "hour", 1, config24)).toEqual(time(0, 30));
    expect(stepSegment(time(0, 30), "hour", -1, config24)).toEqual(time(23, 30));
  });

  it("wraps the hour inside the period in 12h", () => {
    expect(stepSegment(time(11, 0), "hour", 1, config12)).toEqual(time(0, 0));
    expect(stepSegment(time(23, 0), "hour", 1, config12)).toEqual(time(12, 0));
    expect(stepSegment(time(12, 0), "hour", -1, config12)).toEqual(time(23, 0));
  });

  it("steps the minute by minuteStep without touching the hour", () => {
    const step15: TimeConfig = { hour12: false, minuteStep: 15 };
    expect(stepSegment(time(9, 45), "minute", 1, step15)).toEqual(time(9, 0));
    expect(stepSegment(time(9, 0), "minute", -1, step15)).toEqual(time(9, 45));
    expect(stepSegment(time(9, 7), "minute", 1, step15)).toEqual(time(9, 15));
    expect(stepSegment(time(9, 7), "minute", -1, step15)).toEqual(time(9, 0));
  });

  it("moves ten steps at a time when asked for a large step", () => {
    expect(stepSegment(time(9, 30), "minute", 1, config24, true)).toEqual(time(9, 40));
    expect(stepSegment(time(9, 30), "hour", 1, config24, true)).toEqual(time(19, 30));
  });

  it("toggles the period with either direction", () => {
    expect(stepSegment(time(9, 0), "period", 1, config12)).toEqual(time(21, 0));
    expect(stepSegment(time(21, 0), "period", -1, config12)).toEqual(time(9, 0));
  });

  it("starts from midnight when the field is empty", () => {
    expect(stepSegment(null, "hour", 1, config24)).toEqual(time(0, 0));
  });

  it("keeps the result inside min/max", () => {
    const bounded: TimeConfig = { ...config24, min: time(9, 0), max: time(17, 0) };
    expect(stepSegment(time(17, 0), "hour", 1, bounded)).toEqual(time(9, 0));
    expect(stepSegment(time(16, 30), "hour", 1, bounded)).toEqual(time(17, 0));
  });
});

describe("jumping to the ends of a segment", () => {
  it("goes to the first and last value", () => {
    expect(jumpSegment(time(9, 30), "hour", "start", config24)).toEqual(time(0, 30));
    expect(jumpSegment(time(9, 30), "hour", "end", config24)).toEqual(time(23, 30));
    expect(jumpSegment(time(9, 30), "minute", "start", config24)).toEqual(time(9, 0));
    expect(jumpSegment(time(9, 30), "minute", "end", config24)).toEqual(time(9, 59));
    expect(jumpSegment(time(9, 30), "hour", "start", config12)).toEqual(time(1, 30));
    expect(jumpSegment(time(21, 30), "hour", "end", config12)).toEqual(time(12, 30));
    expect(jumpSegment(time(9, 30), "hour", "end", config12)).toEqual(time(0, 30));
    expect(jumpSegment(time(21, 30), "period", "start", config12)).toEqual(time(9, 30));
    expect(jumpSegment(time(9, 30), "period", "end", config12)).toEqual(time(21, 30));
  });

  it("lands on a minuteStep multiple", () => {
    const step15: TimeConfig = { hour12: false, minuteStep: 15 };
    expect(jumpSegment(time(9, 30), "minute", "end", step15)).toEqual(time(9, 45));
  });
});

describe("typing digits", () => {
  it("a single digit above the first possible digit commits at once (24h hour)", () => {
    expect(typeDigit(null, "", "hour", "5", config24)).toEqual({
      value: time(5, 0),
      buffer: "",
      done: true,
    });
  });

  it("waits for a second digit, then commits", () => {
    const first = typeDigit(time(0, 0), "", "hour", "1", config24);
    expect(first).toEqual({ value: time(1, 0), buffer: "1", done: false });
    const second = typeDigit(first.value, first.buffer, "hour", "4", config24);
    expect(second).toEqual({ value: time(14, 0), buffer: "", done: true });
  });

  it("restarts when the two digits are not a valid hour", () => {
    const result = typeDigit(time(2, 0), "2", "hour", "7", config24);
    expect(result).toEqual({ value: time(7, 0), buffer: "", done: true });
  });

  it("types minutes", () => {
    expect(typeDigit(time(9, 0), "", "minute", "3", config24)).toEqual({
      value: time(9, 3),
      buffer: "3",
      done: false,
    });
    expect(typeDigit(time(9, 3), "3", "minute", "0", config24)).toEqual({
      value: time(9, 30),
      buffer: "",
      done: true,
    });
    expect(typeDigit(time(9, 0), "", "minute", "7", config24)).toEqual({
      value: time(9, 7),
      buffer: "",
      done: true,
    });
  });

  it("types a 12h hour in the current period", () => {
    expect(typeDigit(time(15, 0), "", "hour", "1", config12).value).toEqual(time(13, 0));
    expect(typeDigit(time(13, 0), "1", "hour", "2", config12).value).toEqual(time(12, 0));
    expect(typeDigit(time(3, 0), "", "hour", "1", config12).value).toEqual(time(1, 0));
    expect(typeDigit(time(1, 0), "1", "hour", "2", config12).value).toEqual(time(0, 0));
    expect(typeDigit(time(0, 0), "", "hour", "9", config12)).toEqual({
      value: time(9, 0),
      buffer: "",
      done: true,
    });
  });

  it("ignores digits typed into the period and non-digits", () => {
    expect(typeDigit(time(9, 0), "", "period", "1", config12).value).toEqual(time(9, 0));
    expect(typeDigit(time(9, 0), "", "hour", "x", config24).value).toEqual(time(9, 0));
  });

  it("types a for AM and p for PM", () => {
    expect(typeDigit(time(9, 0), "", "period", "p", config12).value).toEqual(time(21, 0));
    expect(typeDigit(time(21, 0), "", "period", "A", config12).value).toEqual(time(9, 0));
  });
});

describe("labels", () => {
  it("names the segments in English and Indonesian", () => {
    expect(timeLabels("en-US")).toMatchObject({ hour: "Hour", minute: "Minute", period: "AM/PM" });
    expect(timeLabels("id-ID")).toMatchObject({ hour: "Jam", minute: "Menit" });
    expect(timeLabels("fr-FR").hour).toBe("Hour");
    expect(timeLabels("not a locale").hour).toBe("Hour");
  });

  it("names AM and PM per locale", () => {
    expect(periodLabels("en-US")).toEqual({ am: "AM", pm: "PM" });
    expect(periodLabels("id-ID").am).toBeTruthy();
  });
});
