import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { BIA, lobbyView } from "@/test/fixtures";
import { PlayerList } from "../PlayerList";

describe("PlayerList", () => {
  it("marks the host, the viewer and offline players", () => {
    const view = lobbyView();
    view.players[2] = { ...view.players[2]!, connection: "disconnected" };

    render(<PlayerList view={view} onKick={vi.fn()} />);

    const ana = screen.getByTestId("player-Ana");
    expect(within(ana).getByText(UI_MESSAGES.LOBBY.HOST)).toBeInTheDocument();
    expect(within(ana).getByText(UI_MESSAGES.LOBBY.YOU)).toBeInTheDocument();
    expect(
      within(screen.getByTestId("player-Caio")).getByText(UI_MESSAGES.LOBBY.OFFLINE),
    ).toBeInTheDocument();
  });

  it("shows the kick button only to the host and only for offline players", () => {
    const view = lobbyView();
    view.players[1] = { ...view.players[1]!, connection: "disconnected" };

    const { rerender } = render(<PlayerList view={view} onKick={vi.fn()} />);
    expect(screen.getAllByRole("button", { name: /Remover/ })).toHaveLength(1);

    rerender(<PlayerList view={{ ...view, meId: BIA }} onKick={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /Remover/ })).toBeNull();
  });

  it("shows the player count", () => {
    render(<PlayerList view={lobbyView()} onKick={vi.fn()} />);

    expect(screen.getByText("3/15")).toBeInTheDocument();
  });
});
