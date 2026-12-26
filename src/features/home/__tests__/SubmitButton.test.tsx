import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useSessionStore } from "@/store/sessionStore";
import { SubmitButton } from "../SubmitButton";

beforeEach(() => useSessionStore.getState().setStatus("connecting"));

describe("SubmitButton", () => {
  it("waits for the connection before allowing to submit", () => {
    render(<SubmitButton pending={false}>Criar</SubmitButton>);
    expect(screen.getByRole("button", { name: UI_MESSAGES.FORM.CONNECTING })).toBeDisabled();

    act(() => useSessionStore.getState().setStatus("connected"));

    expect(screen.getByRole("button", { name: "Criar" })).toBeEnabled();
  });

  it("stays locked while the action is pending", () => {
    useSessionStore.getState().setStatus("connected");

    render(<SubmitButton pending>Criar</SubmitButton>);

    expect(screen.getByRole("button", { name: "Criar" })).toBeDisabled();
  });
});
