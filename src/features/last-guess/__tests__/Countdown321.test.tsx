import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRoomStore } from "@/store/roomStore";
import { countdownLeftMs } from "@/lib/countdown";
import { Countdown321 } from "../Countdown321";

describe("countdownLeftMs", () => {
  it("counts from when the last guess started on the server", () => {
    expect(countdownLeftMs(61_000, 60, 0, 1_500)).toBe(1_000);
  });

  it("is zero long after the start (e.g. after a reload)", () => {
    expect(countdownLeftMs(61_000, 60, 0, 30_000)).toBe(0);
  });
});

describe("Countdown321", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    useRoomStore.setState({ clockOffset: 0 });
  });
  afterEach(() => vi.useRealTimers());

  it("shows 3, 2, 1 and then disappears", () => {
    render(<Countdown321 endsAt={61_000} totalSeconds={60} />);

    expect(screen.getByText("3")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByText("2")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByText("1")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1_000));
    expect(screen.queryByTestId("countdown")).toBeNull();
  });

  it("does not show up when the phase started long ago", () => {
    vi.setSystemTime(20_000);

    render(<Countdown321 endsAt={61_000} totalSeconds={60} />);

    expect(screen.queryByTestId("countdown")).toBeNull();
  });
});
