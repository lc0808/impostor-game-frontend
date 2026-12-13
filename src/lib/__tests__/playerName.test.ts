import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { validatePlayerName } from "../playerName";

describe("validatePlayerName", () => {
  it("trims and collapses spaces", () => {
    expect(validatePlayerName("  Ana   Clara ")).toEqual({ ok: true, name: "Ana Clara" });
  });

  it("asks for a name when empty", () => {
    expect(validatePlayerName("   ")).toEqual({
      ok: false,
      message: UI_MESSAGES.FORM.NAME_REQUIRED,
    });
  });

  it("rejects names longer than 20 characters", () => {
    expect(validatePlayerName("a".repeat(21))).toEqual({
      ok: false,
      message: UI_MESSAGES.FORM.NAME_TOO_LONG,
    });
  });
});
