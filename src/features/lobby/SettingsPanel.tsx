import {
  Briefcase,
  Car,
  HeartPulse,
  Leaf,
  MapPin,
  Minus,
  PartyPopper,
  PawPrint,
  Plus,
  Shirt,
  Shuffle,
  Sofa,
  Trophy,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { cn } from "@/lib/cn";
import { impostorOptions } from "@/lib/round";
import type { UpdateSettingsPayload } from "@/protocol/events";
import { LAST_GUESS_OPTIONS } from "@/protocol/limits";
import type { RoomView } from "@/protocol/views";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  mixed: Shuffle,
  food: Utensils,
  animals: PawPrint,
  places: MapPin,
  jobs: Briefcase,
  home: Sofa,
  sports: Trophy,
  transport: Car,
  body: HeartPulse,
  clothes: Shirt,
  nature: Leaf,
  parties: PartyPopper,
};

/**
 * Configurações da próxima rodada: editáveis pelo host, somente leitura para os demais.
 */
export function SettingsPanel({ view }: { view: RoomView }) {
  const isHost = view.meId === view.hostId;
  const update = useAction("room:updateSettings");
  const options = impostorOptions(view);
  const max = options.at(-1) ?? 1;
  const online = view.players.filter((p) => p.connection === "connected").length;
  const { impostorCount, categoryId, lastGuessSeconds } = view.settings;

  /**
   * Envia só o campo alterado.
   */
  const change = (patch: UpdateSettingsPayload) => void update.run(patch);

  return (
    <section className="panel flex flex-col gap-5 p-5">
      <h2 className="font-display text-muted text-xs font-bold tracking-[0.3em] uppercase">
        {UI_MESSAGES.ROUND_SETTINGS.TITLE}
      </h2>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-semibold">{UI_MESSAGES.ROUND_SETTINGS.IMPOSTORS}</span>
          <span className="text-muted text-xs">
            {fillMessage(UI_MESSAGES.ROUND_SETTINGS.MAX_HINT, { n: max, online })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isHost ? (
            <StepButton
              label="Menos impostores"
              disabled={impostorCount <= 1}
              onClick={() => change({ impostorCount: impostorCount - 1 })}
            >
              <Minus className="size-4" aria-hidden />
            </StepButton>
          ) : null}
          <motion.span
            key={impostorCount}
            data-testid="impostor-count"
            initial={{ scale: 1.6, color: "#ff2e63" }}
            animate={{ scale: 1, color: "#f4f1ff" }}
            className={cn(
              "font-display w-10 text-center text-3xl font-black",
              impostorCount > max && "text-impostor",
            )}
          >
            {impostorCount}
          </motion.span>
          {isHost ? (
            <StepButton
              label="Mais impostores"
              disabled={impostorCount >= max}
              onClick={() => change({ impostorCount: impostorCount + 1 })}
            >
              <Plus className="size-4" aria-hidden />
            </StepButton>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-semibold" id="category-label">
          {UI_MESSAGES.ROUND_SETTINGS.CATEGORY}
        </span>
        <div role="radiogroup" aria-labelledby="category-label" className="grid grid-cols-3 gap-2">
          {view.categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Shuffle;
            const selected = category.id === categoryId;
            return (
              <motion.button
                key={category.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={category.name}
                disabled={!isHost}
                whileTap={{ scale: 0.94 }}
                onClick={() => change({ categoryId: category.id })}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-[11px] leading-tight font-semibold transition",
                  selected
                    ? "border-crew bg-crew/10 text-crew shadow-[var(--shadow-neon-cyan)]"
                    : "border-line bg-void/40 text-muted",
                  isHost && !selected && "hover:border-muted/60 hover:text-ink",
                  !isHost && !selected && "opacity-50",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {category.name}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-semibold" id="guess-time-label">
          {UI_MESSAGES.ROUND_SETTINGS.GUESS_TIME}
        </span>
        <div
          role="radiogroup"
          aria-label={UI_MESSAGES.ROUND_SETTINGS.GUESS_TIME}
          className="bg-void/40 grid grid-cols-4 gap-1 rounded-2xl p-1"
        >
          {LAST_GUESS_OPTIONS.map((seconds) => {
            const selected = seconds === lastGuessSeconds;
            return (
              <button
                key={seconds}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!isHost}
                onClick={() => change({ lastGuessSeconds: seconds })}
                className={cn(
                  "min-h-11 rounded-xl font-mono text-sm font-bold transition",
                  selected ? "bg-acid text-void" : "text-muted",
                  isHost && !selected && "hover:text-ink",
                )}
              >
                {fillMessage(UI_MESSAGES.ROUND_SETTINGS.SECONDS, { n: seconds })}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface StepButtonProps {
  label: string;
  disabled: boolean;
  onClick(): void;
  children: React.ReactNode;
}

/**
 * Botão redondo de mais/menos do seletor de impostores.
 */
function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      className="border-line bg-surface-2 hover:border-impostor/60 flex size-11 items-center justify-center rounded-full border transition disabled:opacity-30"
    >
      {children}
    </motion.button>
  );
}
