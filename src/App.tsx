import { installSoundUnlock } from "@/lib/sound";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Toaster } from "sonner";
import { LiveBackground } from "@/components/fx/LiveBackground";
import { CreatePage } from "@/features/home/CreatePage";
import { HomePage } from "@/features/home/HomePage";
import { JoinPage } from "@/features/home/JoinPage";
import { GameShell } from "@/features/shell/GameShell";
import { useReducedFx } from "@/lib/fx";
import { getConnection } from "@/realtime/instance";

/**
 * Raiz do app: abre a conexão uma vez, aplica o modo de efeitos e monta as rotas.
 */
export function App() {
  const reduced = useReducedFx();

  useEffect(() => installSoundUnlock(), []);

  useEffect(() => {
    getConnection().start();
  }, []);

  useEffect(() => installSoundUnlock(), []);

  useEffect(() => {
    document.documentElement.dataset.fx = reduced ? "reduced" : "full";
  }, [reduced]);

  return (
    <BrowserRouter>
      <LiveBackground />
      <GameShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/criar" element={<CreatePage />} />
          <Route path="/entrar" element={<JoinPage />} />
          <Route path="/sala/:code" element={<JoinPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GameShell>
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{ className: "!bg-surface-2 !border-line !text-ink !rounded-2xl !font-sans" }}
      />
    </BrowserRouter>
  );
}
