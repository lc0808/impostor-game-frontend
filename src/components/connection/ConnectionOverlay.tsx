import { RotateCw, WifiOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { UI_MESSAGES } from "@/constants/uiMessages";
import type { ConnectionStatus } from "@/store/sessionStore";

interface ConnectionOverlayProps {
  status: ConnectionStatus;
  onRetry(): void;
}

/**
 * Faixa sobre a tela enquanto a conexão cai; o jogo continua visível por trás.
 */
export function ConnectionOverlay({ status, onRetry }: ConnectionOverlayProps) {
  const visible = status === "reconnecting" || status === "failed";
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="status"
          aria-live="assertive"
          className="fixed inset-x-0 top-0 z-40 flex justify-center p-3"
          initial={{ y: -80 }}
          animate={{ y: 0 }}
          exit={{ y: -80 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
        >
          <div className="panel border-impostor/40 bg-surface flex w-full max-w-md items-center gap-3 px-4 py-3">
            {status === "failed" ? (
              <>
                <WifiOff className="text-impostor size-5 shrink-0" aria-hidden />
                <p className="flex-1 text-sm">{UI_MESSAGES.CONNECTION.FAILED}</p>
                <Button size="sm" variant="danger" onClick={onRetry}>
                  {UI_MESSAGES.CONNECTION.RETRY}
                </Button>
              </>
            ) : (
              <>
                <RotateCw className="text-crew size-5 shrink-0 animate-spin" aria-hidden />
                <p className="animate-flicker flex-1 text-sm">
                  {UI_MESSAGES.CONNECTION.RECONNECTING}
                </p>
              </>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
