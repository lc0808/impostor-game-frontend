import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRoomStore } from "@/store/roomStore";
import { useCountdown, useElapsed } from "../useCountdown";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(100_000);
  useRoomStore.setState({ clockOffset: 0 });
});

afterEach(() => vi.useRealTimers());

describe("useCountdown", () => {
  it("counts down to the deadline and stops at zero", () => {
    const { result } = renderHook(() => useCountdown(103_000));
    expect(result.current).toBe(3_000);

    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current).toBe(2_000);

    act(() => vi.advanceTimersByTime(5_000));
    expect(result.current).toBe(0);
  });

  it("applies the server clock offset", () => {
    useRoomStore.setState({ clockOffset: 1_000 });

    const { result } = renderHook(() => useCountdown(103_000));

    expect(result.current).toBe(2_000);
  });

  it("is zero without a deadline", () => {
    expect(renderHook(() => useCountdown(null)).result.current).toBe(0);
  });
});

describe("useElapsed", () => {
  it("counts time since mount", () => {
    const { result } = renderHook(() => useElapsed());

    act(() => vi.advanceTimersByTime(65_000));

    expect(result.current).toBe(65_000);
  });
});
