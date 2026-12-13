import { describe, expect, it } from "vitest";
import { ErrorCode } from "@/protocol/errors";
import { FakeSocket } from "@/test/FakeSocket";
import { emitWithAck } from "../emit";
import type { GameSocket } from "../socket";

const asSocket = (s: FakeSocket) => s as unknown as GameSocket;

describe("emitWithAck", () => {
  it("resolves with the server ack", async () => {
    const socket = new FakeSocket();
    socket.ackResponse = { ok: true, data: 42 };

    await expect(emitWithAck(asSocket(socket), "room:leave", {})).resolves.toEqual({
      ok: true,
      data: 42,
    });
    expect(socket.emitted).toEqual([{ event: "room:leave", payload: {} }]);
  });

  it("turns a timeout into an INTERNAL error ack", async () => {
    const socket = new FakeSocket();
    socket.ackDelayMs = 50;

    await expect(emitWithAck(asSocket(socket), "room:leave", {}, 10)).resolves.toEqual({
      ok: false,
      code: ErrorCode.INTERNAL,
    });
  });
});
