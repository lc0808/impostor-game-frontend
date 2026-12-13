import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { BIA, lobbyView, player } from "@/test/fixtures";
import { renderWithSocket } from "@/test/renderWithSocket";
import { SettingsPanel } from "../SettingsPanel";

describe("SettingsPanel", () => {
  it("lets the host pick a category", async () => {
    const { socket } = renderWithSocket(<SettingsPanel view={lobbyView()} />);

    await userEvent.click(screen.getByRole("radio", { name: "Animais" }));

    expect(socket.emitted).toContainEqual({
      event: "room:updateSettings",
      payload: { categoryId: "animals" },
    });
  });

  it("limits impostors to what the connected players allow", () => {
    renderWithSocket(<SettingsPanel view={lobbyView()} />);

    expect(screen.getByRole("button", { name: /Mais impostores/ })).toBeDisabled();
    expect(screen.getByTestId("impostor-count")).toHaveTextContent("1");
  });

  it("allows more impostors with more people online", async () => {
    const view = lobbyView();
    view.players.push(player({ id: "d", name: "Duda" }), player({ id: "e", name: "Edu" }));
    const { socket } = renderWithSocket(<SettingsPanel view={view} />);

    await userEvent.click(screen.getByRole("button", { name: /Mais impostores/ }));

    expect(socket.emitted).toContainEqual({
      event: "room:updateSettings",
      payload: { impostorCount: 2 },
    });
  });

  it("changes the guess time", async () => {
    const { socket } = renderWithSocket(<SettingsPanel view={lobbyView()} />);

    await userEvent.click(
      within(
        screen.getByRole("radiogroup", { name: UI_MESSAGES.ROUND_SETTINGS.GUESS_TIME }),
      ).getByRole("radio", { name: "90s" }),
    );

    expect(socket.emitted).toContainEqual({
      event: "room:updateSettings",
      payload: { lastGuessSeconds: 90 },
    });
  });

  it("is read-only for other players", () => {
    renderWithSocket(<SettingsPanel view={lobbyView({ meId: BIA })} />);

    expect(screen.getByRole("radio", { name: "Animais" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Mais impostores/ })).toBeNull();
  });
});
