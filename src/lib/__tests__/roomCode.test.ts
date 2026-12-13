import { describe, expect, it } from "vitest";
import { buildInviteLink, isValidRoomCode, normalizeRoomCode } from "../roomCode";

describe("normalizeRoomCode", () => {
  it("uppercases, strips spaces and drops characters outside the alphabet", () => {
    expect(normalizeRoomCode(" ab c-d2 ")).toBe("ABCD2");
  });

  it("cuts at five characters", () => {
    expect(normalizeRoomCode("abcdefgh")).toBe("ABCDE");
  });
});

describe("isValidRoomCode", () => {
  it.each([
    ["ABCDE", true],
    ["ABCD", false],
    ["ABCD0", false],
    ["abcde", false],
  ])("%s → %s", (code, expected) => {
    expect(isValidRoomCode(code)).toBe(expected);
  });
});

describe("buildInviteLink", () => {
  it("points to the room route", () => {
    expect(buildInviteLink("https://jogo.app", "ABCDE")).toBe("https://jogo.app/sala/ABCDE");
  });
});
