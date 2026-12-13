import { DoorOpen, Ghost, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { FxToggle } from "../shell/FxToggle";
import { Logo } from "./Logo";

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

/**
 * Tela inicial: marca, slogan e as duas portas de entrada.
 */
export function HomePage() {
  const navigate = useNavigate();
  return (
    <motion.main
      className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-10 px-6 py-12"
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.12 }}
    >
      <motion.div variants={item} className="flex flex-col items-center gap-4 text-center">
        <motion.div
          className="border-impostor/40 bg-impostor/10 mb-2 flex size-24 items-center justify-center rounded-[2rem] border shadow-[var(--shadow-neon-red)]"
          animate={{ rotate: [0, -4, 4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Ghost className="text-impostor size-12" aria-hidden />
        </motion.div>
        <Logo />
        <p className="text-muted text-lg">{UI_MESSAGES.BRAND.TAGLINE}</p>
      </motion.div>

      <motion.div variants={item} className="flex flex-col gap-3">
        <Button size="lg" block onClick={() => navigate("/criar")}>
          <Plus className="size-5" aria-hidden />
          {UI_MESSAGES.HOME.CREATE}
        </Button>
        <Button size="lg" variant="ghost" block onClick={() => navigate("/entrar")}>
          <DoorOpen className="size-5" aria-hidden />
          {UI_MESSAGES.HOME.JOIN}
        </Button>
      </motion.div>

      <motion.section variants={item} className="panel p-6">
        <h2 className="font-display text-acid mb-4 text-xs font-bold tracking-[0.3em] uppercase">
          {UI_MESSAGES.HOME.HOW_TO_TITLE}
        </h2>
        <ol className="flex flex-col gap-3">
          {UI_MESSAGES.HOME.HOW_TO_STEPS.map((step, i) => (
            <li key={step} className="text-ink/90 flex gap-3 text-sm">
              <span className="text-impostor font-mono">0{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </motion.section>

      <motion.div variants={item} className="flex justify-center">
        <FxToggle />
      </motion.div>
    </motion.main>
  );
}
