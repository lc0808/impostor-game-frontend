import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { setConnectionForTests } from "@/realtime/instance";
import { useRoomStore } from "@/store/roomStore";
import { useSessionStore } from "@/store/sessionStore";
import { FakeSocket } from "@/test/FakeSocket";
import { gameView, lobbyView } from "@/test/fixtures";
import { GameShell } from "../GameShell";

/**
 * Renderiza o shell com um conteúdo de rota marcador.
 */
function renderShell() {
  return render(
    <MemoryRouter>
      <GameShell>
        <p>conteúdo da rota</p>
      </GameShell>
    </MemoryRouter>,
  );
}

const withSession = () =>
  useSessionStore
    .getState()
    .setSession(
      { roomCode: "ABCDE", playerId: "p", sessionToken: "tok", snapshot: lobbyView() },
      "Ana",
    );

beforeEach(() => {
  setConnectionForTests(new FakeSocket());
  useSessionStore.getState().clearSession();
  useSessionStore.getState().setStatus("connected");
  useRoomStore.getState().reset();
});

describe("GameShell", () => {
  it("renders the route when there is no session", () => {
    renderShell();

    expect(screen.getByText("conteúdo da rota")).toBeInTheDocument();
  });

  it("shows a loading state while waiting for the first snapshot", () => {
    withSession();

    renderShell();

    expect(screen.getByText(UI_MESSAGES.CONNECTION.LOADING)).toBeInTheDocument();
  });

  it("shows the lobby when the room is in the lobby", () => {
    withSession();
    useRoomStore.getState().applySnapshot(lobbyView(), 0);

    renderShell();

    expect(screen.getByText(UI_MESSAGES.LOBBY.CODE_CAPTION)).toBeInTheDocument();
    expect(screen.queryByText("conteúdo da rota")).toBeNull();
  });

  it("keeps the room visible under the reconnecting overlay", () => {
    withSession();
    useRoomStore.getState().applySnapshot(lobbyView(), 0);
    useSessionStore.getState().setStatus("reconnecting");

    renderShell();

    expect(screen.getByText(UI_MESSAGES.CONNECTION.RECONNECTING)).toBeInTheDocument();
    expect(screen.getByText(UI_MESSAGES.LOBBY.CODE_CAPTION)).toBeInTheDocument();
  });

  it("shows the take-over screen when another tab took the session", () => {
    withSession();
    useSessionStore.getState().setStatus("replaced");

    renderShell();

    expect(
      screen.getByRole("button", { name: UI_MESSAGES.CONNECTION.REPLACED_ACTION }),
    ).toBeInTheDocument();
  });

  it("asks to reload when the protocol is outdated", () => {
    useSessionStore.getState().setStatus("outdated");

    renderShell();

    expect(
      screen.getByRole("button", { name: UI_MESSAGES.CONNECTION.OUTDATED_ACTION }),
    ).toBeInTheDocument();
  });

  it.each([
    ["PLAYING", UI_MESSAGES.ROUND.HOLD],
    ["LAST_GUESS", UI_MESSAGES.LAST_GUESS.REVEAL_ONE],
    ["RESULT", UI_MESSAGES.RESULT.WORD_WAS],
  ] as const)("renders the %s phase", async (phase, text) => {
    withSession();
    useRoomStore.getState().applySnapshot(
      gameView(phase, {
        impostors: [{ id: "x", name: "Bia", guessed: false, guess: null, correct: null }],
        winner: phase === "RESULT" ? "crew" : null,
      }),
      0,
    );

    renderShell();

    expect((await screen.findAllByText(text)).length).toBeGreaterThan(0);
  });
});
