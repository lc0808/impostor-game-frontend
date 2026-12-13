import { create } from "zustand";
import type { RoomView } from "@/protocol/views";

interface RoomState {
  view: RoomView | null;
  clockOffset: number;
  applySnapshot(view: RoomView, now?: number): boolean;
  reset(): void;
}

export const useRoomStore = create<RoomState>()((set, get) => ({
  view: null,
  clockOffset: 0,
  applySnapshot: (view, now = Date.now()) => {
    const current = get().view;
    if (current && current.code === view.code && view.stateVersion <= current.stateVersion) {
      return false;
    }
    set({ view, clockOffset: view.serverNow - now });
    return true;
  },
  reset: () => set({ view: null, clockOffset: 0 }),
}));
