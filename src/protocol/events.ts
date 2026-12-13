import type { Ack } from "./errors";
import type { JoinResult, RoomView } from "./views";

export interface CreateRoomPayload {
  playerName: string;
}
export interface JoinRoomPayload {
  roomCode: string;
  playerName: string;
}
export interface KickPlayerPayload {
  playerId: string;
}
export interface UpdateSettingsPayload {
  impostorCount?: number;
  categoryId?: string;
  lastGuessSeconds?: number;
}
export interface GuessPayload {
  guess: string;
}
type Empty = Record<string, never>;
type Handler<P, T = null> = (payload: P, ack: (res: Ack<T>) => void) => void;

export interface ClientToServerEvents {
  "room:create": Handler<CreateRoomPayload, JoinResult>;
  "room:join": Handler<JoinRoomPayload, JoinResult>;
  "room:leave": Handler<Empty>;
  "room:kick": Handler<KickPlayerPayload>;
  "room:updateSettings": Handler<UpdateSettingsPayload>;
  "round:start": Handler<Empty>;
  "round:end": Handler<Empty>;
  "guess:submit": Handler<GuessPayload>;
  "round:skipGuess": Handler<Empty>;
  "room:backToLobby": Handler<Empty>;
}

export interface ServerToClientEvents {
  "room:snapshot": (view: RoomView) => void;
  "session:replaced": () => void;
}
