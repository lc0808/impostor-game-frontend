import { motion } from "motion/react";
import { GlitchText } from "@/components/fx/GlitchText";

interface FullScreenMessageProps {
  title: string;
  text?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

/**
 * Tela cheia para estados que interrompem o jogo (outra aba, versão nova, carregando).
 */
export function FullScreenMessage({ title, text, icon, action }: FullScreenMessageProps) {
  return (
    <motion.main
      className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {icon}
      <GlitchText as="h1" text={title} className="font-display max-w-md text-2xl font-bold" />
      {text ? <p className="text-muted max-w-sm">{text}</p> : null}
      {action}
    </motion.main>
  );
}
