import { useEffect, useState } from "react";
import { useReducedFx } from "@/lib/fx";

const GLYPHS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789#%&@";

interface ScrambleTextProps {
  text: string;
  className?: string;
  charClassName?: string;
  durationMs?: number;
}

/**
 * Embaralha as letras antes de fixar o texto, como um código sendo decifrado.
 * Com `charClassName`, cada caractere fica numa célula própria (útil para largura fixa).
 */
export function ScrambleText({
  text,
  className,
  charClassName,
  durationMs = 700,
}: ScrambleTextProps) {
  const reduced = useReducedFx();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const fixed = Math.floor(progress * text.length);
      setShown(
        [...text]
          .map((c, i) => (i < fixed ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, durationMs, reduced]);

  const visible = reduced ? text : shown;
  return (
    <span className={className} aria-label={text}>
      {charClassName
        ? [...visible].map((char, i) => (
            <span key={i} className={charClassName} aria-hidden>
              {char}
            </span>
          ))
        : visible}
    </span>
  );
}
