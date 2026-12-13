import { useId } from "react";
import { cn } from "@/lib/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
}

/**
 * Campo de texto com rótulo e mensagem de erro ligada por acessibilidade.
 */
export function Input({ label, error, className, ...props }: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-muted text-xs font-semibold tracking-[0.2em] uppercase">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "border-line bg-void/70 text-ink placeholder:text-muted/50 focus:border-crew h-14 rounded-2xl border px-5 text-lg transition outline-none focus:shadow-[var(--shadow-neon-cyan)]",
          error && "border-impostor focus:border-impostor focus:shadow-[var(--shadow-neon-red)]",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-impostor text-sm">
          {error}
        </p>
      ) : null}
    </div>
  );
}
