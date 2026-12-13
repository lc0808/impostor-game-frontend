import { describe, expect, it } from "vitest";
import { ANA, BIA } from "@/test/fixtures";
import { avatarFor } from "../avatar";

describe("avatarFor", () => {
  it("is stable for the same player", () => {
    expect(avatarFor(ANA)).toEqual(avatarFor(ANA));
  });

  it("returns hues between 0 and 359 with the accent close to the main hue", () => {
    const { hue, accentHue } = avatarFor(BIA);

    expect(hue).toBeGreaterThanOrEqual(0);
    expect(hue).toBeLessThan(360);
    const distance = (accentHue - hue + 360) % 360;
    expect(distance).toBeGreaterThanOrEqual(30);
    expect(distance).toBeLessThanOrEqual(70);
  });

  it("spreads different players", () => {
    const ids = Array.from({ length: 20 }, (_, i) => `player-${i}`);

    expect(new Set(ids.map((id) => avatarFor(id).hue)).size).toBeGreaterThan(10);
  });
});
