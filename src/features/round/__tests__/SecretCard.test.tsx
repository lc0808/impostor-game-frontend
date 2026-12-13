import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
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
});
