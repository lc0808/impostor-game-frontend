import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { setConnectionForTests } from "@/realtime/instance";
import { FakeSocket } from "@/test/FakeSocket";
import { useAction } from "../useAction";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

/**
 * Instala uma conexão falsa e devolve o socket.
 */
function installSocket(): FakeSocket {
  const socket = new FakeSocket();
  setConnectionForTests(socket);
  return socket;
}

describe("useAction", () => {
  it("is pending while waiting the ack and returns the data", async () => {
    const socket = installSocket();
    socket.ackResponse = { ok: true, data: null };
    socket.ackDelayMs = 20;
    const { result } = renderHook(() => useAction("room:leave"));

    let promise!: Promise<unknown>;
    act(() => {
      promise = result.current.run({});
    });
    expect(result.current.pending).toBe(true);
    await act(async () => {
      await promise;
    });

    expect(result.current.pending).toBe(false);
    await expect(promise).resolves.toEqual({ ok: true, data: null });
  });

  it("shows the error message as a toast", async () => {
    const socket = installSocket();
    socket.ackResponse = { ok: false, code: "NOT_HOST" };
    const { result } = renderHook(() => useAction("room:kick"));

    await act(() => result.current.run({ playerId: "x" }));

    expect(toast.error).toHaveBeenCalledWith(UI_MESSAGES.ERRORS.NOT_HOST);
  });

  it("skips the toast when asked to handle errors inline", async () => {
    const socket = installSocket();
    socket.ackResponse = { ok: false, code: "NAME_TAKEN" };
    const { result } = renderHook(() => useAction("room:join", { silent: true }));

    await act(() => result.current.run({ roomCode: "ABCDE", playerName: "Ana" }));

    expect(toast.error).not.toHaveBeenCalled();
  });
});
