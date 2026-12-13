import { avatarFor } from "@/lib/avatar";
import { cn } from "@/lib/cn";

interface AvatarProps {
  playerId: string;
  name: string;
  offline?: boolean;
  className?: string;
}

/**
 * Ficha redonda do jogador: anel em gradiente na cor dele, fundo escuro e a inicial
 * centralizada, com tamanho proporcional ao avatar.
 */
export function Avatar({ playerId, name, offline = false, className }: AvatarProps) {
  const { hue, accentHue } = avatarFor(playerId);
  return (
    <div
      className={cn(
        "@container relative size-12 shrink-0 rounded-full p-[2px] transition",
        offline && "opacity-40 grayscale",
        className,
      )}
      style={{
        background: `conic-gradient(from 140deg, hsl(${hue} 95% 62%), hsl(${accentHue} 95% 66%), hsl(${hue} 95% 62%))`,
        boxShadow: offline ? undefined : `0 0 14px hsl(${hue} 95% 55% / 0.45)`,
      }}
      aria-hidden
    >
      <div
        className="flex size-full items-center justify-center rounded-full"
        style={{
          background: `radial-gradient(circle at 30% 25%, hsl(${hue} 60% 22%), hsl(${hue} 45% 9%) 70%)`,
        }}
      >
        <span
          className="font-display text-[42cqw] leading-none font-black"
          style={{
            color: `hsl(${hue} 100% 82%)`,
            textShadow: `0 0 10px hsl(${hue} 95% 60% / 0.6)`,
          }}
        >
          {name.charAt(0).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
