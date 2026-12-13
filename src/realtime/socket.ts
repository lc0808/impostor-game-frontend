import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "@/protocol/events";

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/**
 * Cria o socket do jogo sem conectar; a conexão é aberta pelo gerenciador.
 */
export function createSocket(url: string): GameSocket {
  return io(url, {
    autoConnect: false,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
    randomizationFactor: 0.5,
    timeout: 10_000,
  });
}

/**
 * Endereço do backend configurado no build, com fallback para o host atual na porta 3000.
 */
export function socketUrl(): string {
  return import.meta.env.VITE_SOCKET_URL || `${location.protocol}//${location.hostname}:3000`;
}
