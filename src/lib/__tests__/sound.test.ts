import { beforeEach, describe, expect, it, vi } from "vitest";
import { playSound, useSoundStore } from "../sound";

/**
 * AudioContext falso que conta quantos osciladores foram criados.
 */
function installFakeAudio() {
  const created = { oscillators: 0 };
  class FakeContext {
    state = "running";
    currentTime = 0;
    destination = {};
    resume = vi.fn();
    createOscillator() {
      created.oscillators += 1;
      return {
        type: "sine",
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
    }
    createGain() {
      return {
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      };
    }
  }
  vi.stubGlobal("AudioContext", FakeContext);
  return created;
}

beforeEach(() => {
  vi.unstubAllGlobals();
  useSoundStore.setState({ muted: false, unlocked: true });
});

describe("playSound", () => {
  it("plays tones when sound is on and unlocked", () => {
    const audio = installFakeAudio();

    playSound("flip");

    expect(audio.oscillators).toBeGreaterThan(0);
  });

  it("stays silent when muted or before the first gesture", () => {
    const audio = installFakeAudio();

    useSoundStore.setState({ muted: true });
    playSound("flip");
    useSoundStore.setState({ muted: false, unlocked: false });
    playSound("flip");

    expect(audio.oscillators).toBe(0);
  });

  it("does not break without Web Audio", () => {
    vi.stubGlobal("AudioContext", undefined);

    expect(() => playSound("win")).not.toThrow();
  });
});
