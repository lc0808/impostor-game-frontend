import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { WAKING_AFTER_MS } from "@/hooks/useServerWaking";
import { useSessionStore } from "@/store/sessionStore";
import { ConnectionOverlay } from "../ConnectionOverlay";

const { WAKING, RECONNECTING } = UI_MESSAGES.CONNECTION;

/**
 * Renderiza a faixa lendo o status atual da store, como o GameShell faz.
 */
function Overlay() {
  const status = useSessionStore((s) => s.status);
  return <ConnectionOverlay status={status} onRetry={() => {}} />;
}

beforeEach(() => {
  vi.useFakeTimers();
  useSessionStore.setState({ status: "connecting", hasConnected: false });
});
afterEach(() => vi.useRealTimers());

describe("ConnectionOverlay", () => {
  it("explains the server is waking up when the first connection is slow", () => {
    render(<Overlay />);
    expect(screen.queryByText(WAKING)).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(WAKING_AFTER_MS));

    expect(screen.getByText(WAKING)).toBeInTheDocument();
  });

  it("keeps the waking notice across failed first attempts", () => {
    render(<Overlay />);
    act(() => vi.advanceTimersByTime(WAKING_AFTER_MS));

    act(() => useSessionStore.getState().setStatus("reconnecting"));

    expect(screen.getByText(WAKING)).toBeInTheDocument();
    expect(screen.queryByText(RECONNECTING)).not.toBeInTheDocument();
  });

  it("shows the lost signal notice at once after having connected", () => {
    useSessionStore.getState().setStatus("connected");
    render(<Overlay />);

    act(() => useSessionStore.getState().setStatus("reconnecting"));

    expect(screen.getByText(RECONNECTING)).toBeInTheDocument();
  });
});
