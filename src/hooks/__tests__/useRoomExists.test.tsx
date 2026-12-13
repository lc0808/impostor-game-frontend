import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useRoomExists } from "../useRoomExists";

/**
 * Substitui o fetch global por uma resposta fixa.
 */
function mockFetch(body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body)));
}

describe("useRoomExists", () => {
  it("stays idle while the code is incomplete", () => {
    const fetchSpy = mockFetch({});

    const { result } = renderHook(() => useRoomExists("ABC"));

    expect(result.current).toBe("idle");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    [{ exists: true, joinable: true }, "ok"],
    [{ exists: true, joinable: false }, "in-round"],
    [{ exists: false, joinable: false }, "not-found"],
  ])("maps %j to %s", async (body, expected) => {
    mockFetch(body);

    const { result } = renderHook(() => useRoomExists("ABCDE"));

    await waitFor(() => expect(result.current).toBe(expected));
  });

  it("does not block the form when the check fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useRoomExists("ABCDE"));

    await waitFor(() => expect(result.current).toBe("unknown"));
  });
});
