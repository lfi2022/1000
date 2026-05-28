import type { Card } from "@road-party/shared";

const typeStyle: Record<Card["type"], { shell: string; badge: string; label: string }> = {
  distance: {
    shell: "border-emerald-300 bg-gradient-to-br from-emerald-700 to-emerald-950",
    badge: "bg-emerald-200 text-emerald-950",
    label: "Distance",
  },
  attack: {
    shell: "border-rose-300 bg-gradient-to-br from-rose-700 to-rose-950",
    badge: "bg-rose-200 text-rose-950",
    label: "Attaque",
  },
  defense: {
    shell: "border-sky-300 bg-gradient-to-br from-sky-700 to-sky-950",
    badge: "bg-sky-200 text-sky-950",
    label: "Parade",
  },
  immunity: {
    shell: "border-amber-200 bg-gradient-to-br from-amber-600 to-slate-950",
    badge: "bg-amber-100 text-amber-950",
    label: "Botte",
  },
  special: {
    shell: "border-fuchsia-200 bg-gradient-to-br from-fuchsia-700 to-slate-950",
    badge: "bg-fuchsia-100 text-fuchsia-950",
    label: "Speciale",
  },
};

type CardViewProps = {
  card: Card;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export function CardView({ card, selected = false, disabled = false, onClick }: CardViewProps) {
  const style = typeStyle[card.type];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative flex aspect-[2.35/3.35] min-h-40 w-full flex-col justify-between overflow-hidden rounded-md border-2 p-3 text-left shadow-xl transition ${style.shell} ${
        selected ? "ring-2 ring-white" : ""
      } ${disabled ? "opacity-50" : "hover:-translate-y-1 active:translate-y-0"}`}
    >
      <div className="pointer-events-none absolute inset-2 rounded-sm border border-white/20" />
      <div className="relative flex items-start justify-between gap-2">
        <span className={`rounded-sm px-2 py-1 text-[10px] font-black uppercase tracking-normal ${style.badge}`}>
          {style.label}
        </span>
        {card.value ? <span className="text-2xl font-black text-white">{card.value}</span> : null}
      </div>
      <div className="relative">
        <strong className="block text-balance text-lg font-black leading-tight text-white sm:text-xl">{card.name}</strong>
        <span className="mt-2 block text-sm leading-snug text-white/80">{card.description}</span>
      </div>
    </button>
  );
}
