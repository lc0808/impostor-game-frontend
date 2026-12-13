import { describe, expect, it } from "vitest";
import { formatClock, remainingMs } from "../time";

describe("remainingMs", () => {
  it("uses the server clock offset", () => {
    expect(remainingMs(10_000, 2_000, 5_000)).toBe(3_000);
  });

  it("never goes below zero", () => {
    expect(remainingMs(1_000, 0, 5_000)).toBe(0);
  });
});

describe("formatClock", () => {
  it.each([
    [0, "0:00"],
    [9_400, "0:09"],
    [65_000, "1:05"],
    [3_725_000, "62:05"],
  ])("%i ms → %s", (ms, text) => {
    expect(formatClock(ms)).toBe(text);
  });
});
