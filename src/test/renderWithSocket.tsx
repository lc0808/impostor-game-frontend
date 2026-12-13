import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { setConnectionForTests } from "@/realtime/instance";
import { FakeSocket } from "./FakeSocket";

/**
 * Renderiza dentro de um roteador com socket falso e devolve o socket para inspecionar emissões.
 */
export function renderWithSocket(ui: React.ReactElement) {
  const socket = new FakeSocket();
  setConnectionForTests(socket);
  return { socket, ...render(<MemoryRouter>{ui}</MemoryRouter>) };
}
