import { Hourglass } from "lucide-react";
import { FullScreenMessage } from "@/components/connection/FullScreenMessage";

/**
 * Tela provisória das fases de rodada até o módulo de rodada existir.
 */
export function RoundPlaceholder() {
  return (
    <FullScreenMessage
      icon={<Hourglass className="text-crew size-12 animate-pulse" aria-hidden />}
      title="Rodada em andamento"
      text="Você entra na próxima."
    />
  );
}
