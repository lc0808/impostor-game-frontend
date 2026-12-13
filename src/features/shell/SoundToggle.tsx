import { Volume2, VolumeX } from "lucide-react";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useSoundStore } from "@/lib/sound";

/**
 * Liga e desliga os efeitos sonoros (preferência salva no aparelho).
 */
export function SoundToggle() {
  const muted = useSoundStore((s) => s.muted);
  const toggle = useSoundStore((s) => s.toggle);
  const label = muted ? UI_MESSAGES.SOUND.OFF : UI_MESSAGES.SOUND.ON;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={!muted}
      title={label}
      className="text-muted hover:text-ink flex size-11 items-center justify-center rounded-xl transition"
    >
      {muted ? (
        <VolumeX className="size-5" aria-hidden />
      ) : (
        <Volume2 className="size-5" aria-hidden />
      )}
    </button>
  );
}
