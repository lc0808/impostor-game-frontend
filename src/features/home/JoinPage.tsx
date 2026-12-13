import { LogIn } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CodeInput } from "@/components/ui/CodeInput";
import { Input } from "@/components/ui/Input";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { useRoomExists } from "@/hooks/useRoomExists";
import { errorMessage } from "@/lib/errors";
import { validatePlayerName } from "@/lib/playerName";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/roomCode";
import { ErrorCode } from "@/protocol/errors";
import { PLAYER_NAME_MAX } from "@/protocol/limits";
import { useSessionStore } from "@/store/sessionStore";
import { enterRoom } from "./enterRoom";
import { FormLayout } from "./FormLayout";

const CODE_ERRORS: ErrorCode[] = [
  ErrorCode.ROOM_NOT_FOUND,
  ErrorCode.ROUND_IN_PROGRESS,
  ErrorCode.ROOM_FULL,
];

/**
 * Tela de entrada: código (validado ao vivo) e nome. Pelo link `/sala/:code` o código vem pronto.
 */
export function JoinPage() {
  const params = useParams();
  const [code, setCode] = useState(() => normalizeRoomCode(params.code ?? ""));
  const [name, setName] = useState(() => useSessionStore.getState().lastName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const check = useRoomExists(code);
  const join = useAction("room:join", { silent: true });

  const liveCodeError =
    check === "not-found"
      ? errorMessage(ErrorCode.ROOM_NOT_FOUND)
      : check === "in-round"
        ? errorMessage(ErrorCode.ROUND_IN_PROGRESS)
        : null;
  const shownCodeError = codeError ?? liveCodeError;

  /**
   * Valida os campos, entra na sala e coloca cada erro do servidor no campo certo.
   */
  async function submit() {
    const nameCheck = validatePlayerName(name);
    const codeOk = isValidRoomCode(code);
    if (!nameCheck.ok) setNameError(nameCheck.message);
    if (!codeOk) setCodeError(errorMessage(ErrorCode.ROOM_NOT_FOUND));
    if (!nameCheck.ok || !codeOk) return;

    const res = await join.run({ roomCode: code, playerName: nameCheck.name });
    if (res.ok) {
      enterRoom(res.data, nameCheck.name);
      return;
    }
    if (res.code === ErrorCode.NAME_TAKEN || res.code === ErrorCode.INVALID_PAYLOAD) {
      setNameError(errorMessage(res.code));
    } else if (CODE_ERRORS.includes(res.code)) {
      setCodeError(errorMessage(res.code));
    } else {
      toast.error(errorMessage(res.code));
    }
  }

  return (
    <FormLayout title={UI_MESSAGES.FORM.JOIN_TITLE} onSubmit={submit}>
      <div className="flex flex-col gap-2">
        <CodeInput
          label={UI_MESSAGES.FORM.CODE_LABEL}
          value={code}
          autoFocus={!params.code}
          tone={shownCodeError ? "error" : check === "ok" ? "ok" : "neutral"}
          onChange={(value) => {
            setCode(value);
            setCodeError(null);
          }}
        />
        <p className="min-h-5 text-sm" role={shownCodeError ? "alert" : undefined}>
          {shownCodeError ? (
            <span className="text-impostor">{shownCodeError}</span>
          ) : check === "checking" ? (
            <span className="text-muted">{UI_MESSAGES.FORM.CODE_CHECKING}</span>
          ) : check === "ok" ? (
            <span className="text-acid">{UI_MESSAGES.FORM.CODE_OK}</span>
          ) : null}
        </p>
      </div>
      <Input
        label={UI_MESSAGES.FORM.NAME_LABEL}
        placeholder={UI_MESSAGES.FORM.NAME_PLACEHOLDER}
        value={name}
        maxLength={PLAYER_NAME_MAX}
        autoFocus={!!params.code}
        autoComplete="nickname"
        error={nameError}
        onChange={(e) => {
          setName(e.target.value);
          setNameError(null);
        }}
      />
      <Button type="submit" variant="crew" size="lg" block loading={join.pending}>
        <LogIn className="size-5" aria-hidden />
        {UI_MESSAGES.FORM.JOIN_SUBMIT}
      </Button>
    </FormLayout>
  );
}
