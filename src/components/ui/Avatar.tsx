import { avatarFor, type AvatarShape } from "@/lib/avatar";
import { cn } from "@/lib/cn";

const PATHS: Record<AvatarShape, string> = {
  blob: "M32 6c12 0 24 8 24 22 0 16-10 30-24 30S8 46 8 30C8 16 20 6 32 6z",
  diamond: "M32 4 58 32 32 60 6 32z",
  hex: "M32 4l24 14v28L32 60 8 46V18z",
  star: "M32 4l7 17 19 2-14 12 4 19-16-10-16 10 4-19L6 23l19-2z",
  drop: "M32 4c10 14 22 24 22 36a22 22 0 0 1-44 0C10 28 22 18 32 4z",
  ring: "M32 6a26 26 0 1 1 0 52 26 26 0 0 1 0-52zm0 14a12 12 0 1 0 0 24 12 12 0 0 0 0-24z",
};

interface AvatarProps {
  playerId: string;
  name: string;
  offline?: boolean;
  className?: string;
}

/**
 * Avatar abstrato e fixo do jogador, com a inicial do nome e brilho na cor dele.
 */
export function Avatar({ playerId, name, offline = false, className }: AvatarProps) {
  const { shape, hue } = avatarFor(playerId);
  const color = `hsl(${hue} 95% 62%)`;
  return (
    <div
      className={cn(
        "relative size-12 shrink-0 transition",
        offline && "opacity-40 grayscale",
        className,
      )}
      style={{ filter: offline ? undefined : `drop-shadow(0 0 10px hsl(${hue} 95% 55% / 0.55))` }}
      aria-hidden
    >
      <svg viewBox="0 0 64 64" className="size-full" fillRule="evenodd">
        <path d={PATHS[shape]} fill={color} />
      </svg>
      <span className="font-display text-void absolute inset-0 flex items-center justify-center text-base font-black mix-blend-hard-light">
        {name.charAt(0).toUpperCase()}
      </span>
    </div>
  );
}
