import { CornerDownLeft } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { GUESS_MAX } from "@/protocol/limits";

/**
 * Campo de chute do impostor, com cara de terminal.
 */
export function GuessTerminal() {
  const id = useId();
  const [guess, setGuess] = useState("");
  const submit = useAction("guess:submit");
  const trimmed = guess.trim();

  return (
    <form
      className="border-impostor/50 bg-void/90 flex flex-col gap-3 rounded-2xl border p-4 font-mono shadow-[var(--shadow-neon-red)]"
      onSubmit={(e) => {
        e.preventDefault();
        if (trimmed) void submit.run({ guess: trimmed });
      }}
    >
      <label htmlFor={id} className="text-impostor text-sm before:content-['>_']">
        {UI_MESSAGES.LAST_GUESS.PROMPT}
      </label>
      <div className="flex items-center gap-2">
        <span className="text-acid" aria-hidden>
          $
        </span>
        <input
          id={id}
          value={guess}
          maxLength={GUESS_MAX}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={UI_MESSAGES.LAST_GUESS.PLACEHOLDER}
          onChange={(e) => setGuess(e.target.value)}
          className="text-ink placeholder:text-muted/40 caret-acid min-h-11 flex-1 bg-transparent text-lg outline-none"
        />
      </div>
      <Button type="submit" block disabled={!trimmed} loading={submit.pending}>
        <CornerDownLeft className="size-4" aria-hidden />
        {UI_MESSAGES.LAST_GUESS.SUBMIT}
      </Button>
    </form>
  );
}
