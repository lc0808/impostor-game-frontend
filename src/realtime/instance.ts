import { createConnection, type Connection } from "./connection";
import { createSocket, socketUrl, type GameSocket } from "./socket";

let connection: Connection | null = null;

/**
 * Devolve a conexão única do app, criando-a na primeira chamada.
 */
export function getConnection(): Connection {
  connection ??= createConnection(() => createSocket(socketUrl()));
  return connection;
}

/**
 * Troca a conexão por uma com socket falso, só para testes.
 */
export function setConnectionForTests(socket: unknown): void {
  connection = createConnection(() => socket as GameSocket);
}
