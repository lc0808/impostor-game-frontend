import { describe, expect, it } from "vitest";
import { ANA, BIA } from "@/test/fixtures";
import { AVATAR_SHAPES, avatarFor } from "../avatar";

describe("avatarFor", () => {
  it("is stable for the same player", () => {
    expect(avatarFor(ANA)).toEqual(avatarFor(ANA));
  });

  it("returns a known shape and a hue between 0 and 359", () => {
    const avatar = avatarFor(BIA);

    expect(AVATAR_SHAPES).toContain(avatar.shape);
    expect(avatar.hue).toBeGreaterThanOrEqual(0);
    expect(avatar.hue).toBeLessThan(360);
  });

  it("spreads different players", () => {
    const ids = Array.from({ length: 20 }, (_, i) => `player-${i}`);

    expect(new Set(ids.map((id) => avatarFor(id).hue)).size).toBeGreaterThan(10);
  });
});
