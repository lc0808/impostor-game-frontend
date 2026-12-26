import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { JoinResult } from "@/protocol/views";

export const SESSION_STORAGE_KEY = "impostor:session";

export type ConnectionStatus =
  "idle" | "connecting" | "connected" | "reconnecting" | "failed" | "replaced" | "outdated";

export type SessionNotice = "expired" | null;

interface SessionState {
  sessionToken: string | null;
  roomCode: string | null;
  lastName: string;
  status: ConnectionStatus;
  hasConnected: boolean;
  notice: SessionNotice;
  setSession(result: JoinResult, name: string): void;
  clearSession(): void;
  setStatus(status: ConnectionStatus): void;
  setNotice(notice: SessionNotice): void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      sessionToken: null,
      roomCode: null,
      lastName: "",
      status: "idle",
      hasConnected: false,
      notice: null,
      setSession: (result, name) =>
        set({ sessionToken: result.sessionToken, roomCode: result.roomCode, lastName: name }),
      clearSession: () => set({ sessionToken: null, roomCode: null }),
      setStatus: (status) =>
        set((s) => ({ status, hasConnected: s.hasConnected || status === "connected" })),
      setNotice: (notice) => set({ notice }),
    }),
    {
      name: SESSION_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ sessionToken, roomCode, lastName }) => ({ sessionToken, roomCode, lastName }),
    },
  ),
);
