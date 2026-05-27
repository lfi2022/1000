import type { Card } from "@road-party/shared";

const typeStyle: Record<Card["type"], string> = {
  distance: "border-emerald-400 bg-emerald-950/70",
  attack: "border-rose-400 bg-rose-950/70",
  defense: "border-sky-400 bg-sky-950/70",
  immunity: "border-amber-300 bg-amber-950/70",
  special: "border-violet-300 bg-violet-950/70",
};

type CardViewProps = {
  card: Card;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export function CardView({ card, selected = false, disabled = false, onClick }: CardViewProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-36 w-full flex-col justify-between rounded-md border p-3 text-left shadow-lg transition ${typeStyle[card.type]} ${
        selected ? "ring-2 ring-white" : ""
      } ${disabled ? "opacity-50" : "hover:-translate-y-1"}`}
    >
      <span className="text-xs font-semibold uppercase tracking-normal text-white/60">{card.type}</span>
      <strong className="text-lg leading-tight text-white">{card.name}</strong>
      <span className="text-sm leading-snug text-white/75">{card.description}</span>
    </button>
  );
}

