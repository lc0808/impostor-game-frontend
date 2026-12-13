import { Sparkle, Sparkles } from "lucide-react";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useFxStore } from "@/lib/fx";

/**
 * Liga e desliga a versão reduzida dos efeitos visuais.
 */
export function FxToggle() {
  const reduced = useFxStore((s) => s.userPrefersReduced);
  const toggle = useFxStore((s) => s.toggle);
  const Icon = reduced ? Sparkle : Sparkles;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reduced}
      className="text-muted hover:text-ink flex min-h-11 items-center gap-2 rounded-full px-4 text-xs transition"
    >
      <Icon className="size-4" aria-hidden />
      {reduced ? UI_MESSAGES.SETTINGS.REDUCED_FX_ON : UI_MESSAGES.SETTINGS.REDUCED_FX_OFF}
    </button>
  );
}
