import { Button } from "@/components/ui/Button";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useSessionStore } from "@/store/sessionStore";

type SubmitButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "children"> & {
  pending: boolean;
};

/**
 * Botão de enviar dos formulários de entrada; fica travado em "Conectando…" até o servidor responder.
 */
export function SubmitButton({ variant, pending, children }: SubmitButtonProps) {
  const connected = useSessionStore((s) => s.status === "connected");
  return (
    <Button type="submit" variant={variant} size="lg" block loading={pending || !connected}>
      {connected ? children : UI_MESSAGES.FORM.CONNECTING}
    </Button>
  );
}
