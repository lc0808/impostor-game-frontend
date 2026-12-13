import { cn } from "@/lib/cn";

interface AvatarProps {
  name: string;
  offline?: boolean;
  className?: string;
}

/**
 * Ficha redonda e neutra do jogador com a inicial do nome.
 * A letra é centralizada pela altura da maiúscula (text-box-trim) e escala com o tamanho do avatar.
 */
export function Avatar({ name, offline = false, className }: AvatarProps) {
  return (
    <div
      className={cn(
        "@container relative size-12 shrink-0 rounded-full bg-[linear-gradient(145deg,#4a4470,#2c2846)] p-[2px] transition",
        offline && "opacity-40",
        className,
      )}
      aria-hidden
    >
      <div className="flex size-full items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#252140,#12101c_75%)]">
        <span className="text-ink text-[40cqw] leading-none font-bold [text-box:trim-both_cap_alphabetic]">
          {name.charAt(0).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
