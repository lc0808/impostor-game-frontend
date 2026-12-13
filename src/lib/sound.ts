import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SoundName = "start" | "flip" | "tick" | "reveal" | "win" | "lose" | "tap";

interface Tone {
  freq: number;
  to?: number;
  at: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
}

const SOUNDS: Record<SoundName, Tone[]> = {
  start: [
    { freq: 220, to: 880, at: 0, dur: 0.35, type: "sawtooth", gain: 0.08 },
    { freq: 880, at: 0.35, dur: 0.15, type: "square", gain: 0.05 },
  ],
  flip: [{ freq: 600, to: 1200, at: 0, dur: 0.12, type: "triangle", gain: 0.12 }],
  tick: [{ freq: 1400, at: 0, dur: 0.04, type: "square", gain: 0.05 }],
  reveal: [
    { freq: 110, to: 55, at: 0, dur: 0.8, type: "sawtooth", gain: 0.12 },
    { freq: 660, to: 220, at: 0.1, dur: 0.6, type: "square", gain: 0.04 },
  ],
  win: [
    { freq: 523, at: 0, dur: 0.15, type: "triangle", gain: 0.12 },
    { freq: 659, at: 0.15, dur: 0.15, type: "triangle", gain: 0.12 },
    { freq: 784, at: 0.3, dur: 0.3, type: "triangle", gain: 0.12 },
  ],
  lose: [
    { freq: 300, to: 80, at: 0, dur: 0.7, type: "sawtooth", gain: 0.1 },
    { freq: 150, to: 60, at: 0.05, dur: 0.7, type: "square", gain: 0.05 },
  ],
  tap: [{ freq: 900, at: 0, dur: 0.03, type: "sine", gain: 0.06 }],
};

interface SoundState {
  muted: boolean;
  unlocked: boolean;
  toggle(): void;
  unlock(): void;
}

export const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      muted: false,
      unlocked: false,
      toggle: () => set((s) => ({ muted: !s.muted })),
      unlock: () => set({ unlocked: true }),
    }),
    { name: "impostor:sound", partialize: ({ muted }) => ({ muted }) },
  ),
);

let context: AudioContext | null = null;

/**
 * Toca um efeito sonoro curto sintetizado na hora (sem arquivos de áudio).
 * Fica mudo se o jogador desligou o som ou ainda não tocou na tela.
 */
export function playSound(name: SoundName): void {
  const { muted, unlocked } = useSoundStore.getState();
  if (muted || !unlocked || typeof AudioContext !== "function") return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime;
    for (const tone of SOUNDS[name]) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = tone.type ?? "sine";
      osc.frequency.setValueAtTime(tone.freq, start + tone.at);
      if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, start + tone.at + tone.dur);
      gain.gain.setValueAtTime(tone.gain ?? 0.1, start + tone.at);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.at + tone.dur);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(start + tone.at);
      osc.stop(start + tone.at + tone.dur + 0.02);
    }
  } catch {
    context = null;
  }
}

/**
 * Libera o áudio no primeiro toque/clique, exigência dos navegadores.
 */
export function installSoundUnlock(): () => void {
  const unlock = () => {
    useSoundStore.getState().unlock();
    window.removeEventListener("pointerdown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  return () => window.removeEventListener("pointerdown", unlock);
}
