import { describe, expect, it } from "vitest";
import { fitWordFontSize } from "../wordFit";

describe("fitWordFontSize", () => {
  it("keeps the max size for short words", () => {
    expect(fitWordFontSize("Pão", 2.25)).toBe("min(2.25rem, 36.67cqw)");
  });

  it("shrinks long words to fit the container width", () => {
    expect(fitWordFontSize("Caminhonete", 2.25)).toBe("min(2.25rem, 10cqw)");
  });

  it("uses the longest word when there are spaces", () => {
    expect(fitWordFontSize("Pé de moleque", 3)).toBe("min(3rem, 15.71cqw)");
  });
});
