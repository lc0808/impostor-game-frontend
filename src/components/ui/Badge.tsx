import { cn } from "@/lib/cn";

interface BadgeProps {
  tone?: "acid" | "muted" | "crew" | "impostor";
  children: React.ReactNode;
  className?: string;
}

const TONES = {
  acid: "border-acid/40 bg-acid/10 text-acid",
  muted: "border-line bg-surface-2 text-muted",
  crew: "border-crew/40 bg-crew/10 text-crew",
  impostor: "border-impostor/40 bg-impostor/10 text-impostor",
};

/**
 * Etiqueta curta de estado (host, você, offline...).
 */
export function Badge({ tone = "muted", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
