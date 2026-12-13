import { describe, expect, it } from "vitest";
import { shouldReduceFx } from "../fx";

describe("shouldReduceFx", () => {
  it("reduces when the system asks for less motion", () => {
    expect(shouldReduceFx({ systemPrefersReduced: true, userPrefersReduced: false })).toBe(true);
  });

  it("reduces when the player turned effects down", () => {
    expect(shouldReduceFx({ systemPrefersReduced: false, userPrefersReduced: true })).toBe(true);
  });

  it("keeps full effects otherwise", () => {
    expect(shouldReduceFx({ systemPrefersReduced: false, userPrefersReduced: false })).toBe(false);
  });
});
