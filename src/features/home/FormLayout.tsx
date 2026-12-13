import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { Logo } from "./Logo";

interface FormLayoutProps {
  title: string;
  onSubmit(): void;
  children: React.ReactNode;
}

/**
 * Moldura das telas de criar e entrar: voltar, marca e um formulário em painel.
 */
export function FormLayout({ title, onSubmit, children }: FormLayoutProps) {
  const navigate = useNavigate();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-8 px-6 py-8">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="text-muted hover:text-ink flex min-h-11 items-center gap-2 self-start text-sm transition"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {UI_MESSAGES.FORM.BACK}
      </button>
      <div className="flex justify-center">
        <Logo size="sm" />
      </div>
      <motion.form
        noValidate
        className="panel flex flex-col gap-6 p-6"
        initial={{ opacity: 0, y: 30, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        {children}
      </motion.form>
    </main>
  );
}
