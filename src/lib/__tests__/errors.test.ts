import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { ErrorCode } from "@/protocol/errors";
import { errorMessage } from "../errors";

describe("errorMessage", () => {
  it.each(Object.values(ErrorCode))("has a non-empty message for %s", (code) => {
    expect(errorMessage(code).length).toBeGreaterThan(0);
  });

  it("uses the configured text", () => {
    expect(errorMessage(ErrorCode.ROOM_FULL)).toBe(UI_MESSAGES.ERRORS.ROOM_FULL);
  });
});
