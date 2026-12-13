import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FxState {
  userPrefersReduced: boolean;
  toggle(): void;
}

export const useFxStore = create<FxState>()(
  persist(
    (set) => ({
      userPrefersReduced: false,
      toggle: () => set((s) => ({ userPrefersReduced: !s.userPrefersReduced })),
    }),
    { name: "impostor:fx" },
  ),
);

/**
 * Decide se os efeitos pesados devem ser desligados.
 */
export function shouldReduceFx(input: {
  systemPrefersReduced: boolean;
  userPrefersReduced: boolean;
}): boolean {
  return input.systemPrefersReduced || input.userPrefersReduced;
}

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Acompanha a preferência de movimento reduzido do sistema.
 */
function subscribeSystem(callback: () => void): () => void {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener("change", callback);
  return () => media?.removeEventListener("change", callback);
}

/**
 * Indica se o app deve usar a versão reduzida dos efeitos agora.
 */
export function useReducedFx(): boolean {
  const systemPrefersReduced = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia?.(QUERY).matches ?? false,
    () => false,
  );
  const userPrefersReduced = useFxStore((s) => s.userPrefersReduced);
  return shouldReduceFx({ systemPrefersReduced, userPrefersReduced });
}
