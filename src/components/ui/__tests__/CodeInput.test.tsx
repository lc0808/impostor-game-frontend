import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { CodeInput } from "../CodeInput";

/**
 * Renderiza o campo controlado, como nas telas.
 */
function Harness() {
  const [code, setCode] = useState("");
  return <CodeInput value={code} onChange={setCode} label="Código da sala" />;
}

describe("CodeInput", () => {
  it("uppercases what is typed and shows one character per box", async () => {
    render(<Harness />);

    await userEvent.type(screen.getByLabelText("Código da sala"), "ab2");

    expect(screen.getByLabelText("Código da sala")).toHaveValue("AB2");
    expect(screen.getAllByTestId("code-box").map((b) => b.textContent)).toEqual([
      "A",
      "B",
      "2",
      "",
      "",
    ]);
  });

  it("cleans pasted text", () => {
    render(<Harness />);

    fireEvent.change(screen.getByLabelText("Código da sala"), { target: { value: " ab c-de9" } });

    expect(screen.getByLabelText("Código da sala")).toHaveValue("ABCDE");
  });
});
