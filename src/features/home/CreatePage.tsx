import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { validatePlayerName } from "@/lib/playerName";
import { PLAYER_NAME_MAX } from "@/protocol/limits";
import { useSessionStore } from "@/store/sessionStore";
import { enterRoom } from "./enterRoom";
import { FormLayout } from "./FormLayout";

/**
 * Tela de criação de sala: só o nome de quem vai ser o host.
 */
export function CreatePage() {
  const [name, setName] = useState(() => useSessionStore.getState().lastName);
  const [error, setError] = useState<string | null>(null);
  const create = useAction("room:create");

  /**
   * Valida o nome e pede ao servidor uma sala nova.
   */
  async function submit() {
    const check = validatePlayerName(name);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    const res = await create.run({ playerName: check.name });
    if (res.ok) enterRoom(res.data, check.name);
  }

  return (
    <FormLayout title={UI_MESSAGES.FORM.CREATE_TITLE} onSubmit={submit}>
      <Input
        label={UI_MESSAGES.FORM.NAME_LABEL}
        placeholder={UI_MESSAGES.FORM.NAME_PLACEHOLDER}
        value={name}
        maxLength={PLAYER_NAME_MAX}
        autoFocus
        autoComplete="nickname"
        error={error}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
      />
      <Button type="submit" size="lg" block loading={create.pending}>
        <Sparkles className="size-5" aria-hidden />
        {UI_MESSAGES.FORM.CREATE_SUBMIT}
      </Button>
    </FormLayout>
  );
}
