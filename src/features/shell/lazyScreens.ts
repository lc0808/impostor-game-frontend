import { lazy } from "react";

/**
 * Importa o módulo da tela da rodada.
 */
const loadRound = () => import("../round/RoundPage");

/**
 * Importa o módulo da tela do chute final.
 */
const loadLastGuess = () => import("../last-guess/LastGuessPage");

/**
 * Importa o módulo da tela de resultado (inclui o confete).
 */
const loadResult = () => import("../result/ResultPage");

export const RoundPage = lazy(() => loadRound().then((m) => ({ default: m.RoundPage })));
export const LastGuessPage = lazy(() =>
  loadLastGuess().then((m) => ({ default: m.LastGuessPage })),
);
export const ResultPage = lazy(() => loadResult().then((m) => ({ default: m.ResultPage })));

/**
 * Baixa em segundo plano as telas de jogo enquanto o grupo está no lobby,
 * para a rodada abrir sem espera quando o host iniciar.
 */
export function prefetchGameScreens(): void {
  void loadRound();
  void loadLastGuess();
  void loadResult();
}
