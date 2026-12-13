import { cn } from "@/lib/cn";

interface GlitchTextProps {
  text: string;
  as?: "h1" | "h2" | "span" | "p";
  className?: string;
}

/**
 * Texto com falhas de sinal periódicas em vermelho e ciano (desligadas nos efeitos reduzidos).
 */
export function GlitchText({ text, as: Tag = "span", className }: GlitchTextProps) {
  return (
    <Tag className={cn("glitch", className)} data-text={text}>
      {text}
    </Tag>
  );
}
