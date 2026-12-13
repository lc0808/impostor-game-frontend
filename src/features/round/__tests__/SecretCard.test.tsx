import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import * as haptics from "@/lib/haptics";
import { SecretCard } from "../SecretCard";

describe("SecretCard", () => {
  it("keeps the word hidden until the card is held", () => {
    render(<SecretCard role="crew" word="Arroz" />);

    expect(screen.queryByText("Arroz")).toBeNull();
    fireEvent.pointerDown(screen.getByRole("button", { name: UI_MESSAGES.ROUND.HOLD }));
    expect(screen.getByText("Arroz")).toBeInTheDocument();
  });

  it("hides again when released", () => {
    render(<SecretCard role="crew" word="Arroz" />);
    const card = screen.getByRole("button", { name: UI_MESSAGES.ROUND.HOLD });

    fireEvent.pointerDown(card);
    fireEvent.pointerUp(card);

    expect(screen.queryByText("Arroz")).toBeNull();
  });

  it("shows IMPOSTOR to the impostor", () => {
    render(<SecretCard role="impostor" word={null} />);

    fireEvent.pointerDown(screen.getByRole("button", { name: UI_MESSAGES.ROUND.HOLD }));

    expect(screen.getByText(UI_MESSAGES.ROUND.IMPOSTOR)).toBeInTheDocument();
  });

  it("works with the keyboard", () => {
    render(<SecretCard role="crew" word="Arroz" />);
    const card = screen.getByRole("button", { name: UI_MESSAGES.ROUND.HOLD });

    fireEvent.keyDown(card, { key: " " });
    expect(screen.getByText("Arroz")).toBeInTheDocument();
    fireEvent.keyUp(card, { key: " " });
    expect(screen.queryByText("Arroz")).toBeNull();
  });

  it("looks exactly the same for crew and impostor, so the glow on faces reveals nothing", () => {
    const buzz = vi.spyOn(haptics, "buzz").mockImplementation(() => undefined);
    const styleOf = (role: "crew" | "impostor") => {
      const { unmount } = render(
        <SecretCard role={role} word={role === "crew" ? "Arroz" : null} />,
      );
      fireEvent.pointerDown(screen.getByRole("button", { name: UI_MESSAGES.ROUND.HOLD }));
      const front = screen.getByTestId("card-front");
      const look = {
        card: front.className,
        word: screen.getByTestId("card-word").className,
        icon: front.querySelector("svg")?.getAttribute("class"),
      };
      unmount();
      return look;
    };

    expect(styleOf("impostor")).toEqual(styleOf("crew"));
    expect(buzz.mock.calls[0]).toEqual(buzz.mock.calls[1]);
  });
});
