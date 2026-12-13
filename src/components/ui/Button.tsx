import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";

const button = cva(
  "relative inline-flex min-h-12 select-none items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 font-display text-sm font-bold uppercase tracking-wider transition-[box-shadow,background-color,opacity] disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      variant: {
        primary:
          "bg-impostor text-white shadow-[var(--shadow-neon-red)] hover:bg-[#ff4777] disabled:shadow-none",
        crew: "bg-crew text-void shadow-[var(--shadow-neon-cyan)] hover:bg-[#5aedff] disabled:shadow-none",
        ghost:
          "border border-line bg-surface-2/60 text-ink hover:border-muted/60 hover:bg-surface-2",
        danger: "border border-impostor/50 bg-impostor/10 text-impostor hover:bg-impostor/20",
      },
      size: {
        md: "",
        lg: "min-h-14 px-8 text-base",
        sm: "min-h-11 rounded-xl px-4 text-xs",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> &
  VariantProps<typeof button> & { loading?: boolean; children?: React.ReactNode };

/**
 * Botão do jogo com brilho néon, feedback de toque e estado de carregamento.
 */
export function Button({
  className,
  variant,
  size,
  block,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -1 }}
      className={cn(button({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </motion.button>
  );
}
