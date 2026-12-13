import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { BIA, gameView } from "@/test/fixtures";
import { renderWithSocket } from "@/test/renderWithSocket";
import { RoundPage } from "../RoundPage";

describe("RoundPage", () => {
  it("shows the category and lets the host end the round after confirming", async () => {
    const { socket } = renderWithSocket(<RoundPage view={gameView("PLAYING")} />);

    expect(screen.getByText("Comidas")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.ROUND.END }));
    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.ROUND.END_CONFIRM }));

    expect(socket.emitted).toContainEqual({ event: "round:end", payload: {} });
  });

  it("hides the end button from other players", () => {
    renderWithSocket(<RoundPage view={gameView("PLAYING", {}, { meId: BIA })} />);

    expect(screen.queryByRole("button", { name: UI_MESSAGES.ROUND.END })).toBeNull();
  });

  it("shows the waiting screen to spectators", () => {
    renderWithSocket(
      <RoundPage
        view={gameView("PLAYING", { myRole: "spectator", secretWord: null }, { meId: BIA })}
      />,
    );

    expect(screen.getByText(UI_MESSAGES.ROUND.SPECTATOR_TITLE)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: UI_MESSAGES.ROUND.HOLD })).toBeNull();
  });
});
