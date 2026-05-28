import type { Card } from "@road-party/shared";

const typeStyle: Record<Card["type"], { shell: string; badge: string; label: string }> = {
  distance: {
    shell: "border-[#5fb37c] bg-gradient-to-br from-[#dff4c7] to-[#66b983] text-[#18351f]",
    badge: "bg-[#2f8f5b] text-white",
    label: "Distance",
  },
  attack: {
    shell: "border-[#d95d4f] bg-gradient-to-br from-[#ffd4c8] to-[#e97964] text-[#4a1712]",
    badge: "bg-[#b94135] text-white",
    label: "Danger",
  },
  defense: {
    shell: "border-[#5aa8c9] bg-gradient-to-br from-[#d8f0ff] to-[#78bdd8] text-[#173447]",
    badge: "bg-[#287ea2] text-white",
    label: "Réparation",
  },
  immunity: {
    shell: "border-[#d99b2b] bg-gradient-to-br from-[#fff0bd] to-[#e5b444] text-[#4a3410]",
    badge: "bg-[#a96f11] text-white",
    label: "Bouclier",
  },
  special: {
    shell: "border-[#a987c8] bg-gradient-to-br from-[#eadcff] to-[#b99bda] text-[#34214e]",
    badge: "bg-[#7650a5] text-white",
    label: "Boost/Événement",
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
      className={`relative flex aspect-[2.35/3.35] min-h-40 w-full flex-col justify-between overflow-hidden rounded-md border-2 p-3 text-left shadow-lg transition ${style.shell} ${
        selected ? "ring-4 ring-[#3b2a1b]/30" : ""
      } ${disabled ? "opacity-50" : "hover:-translate-y-1 active:translate-y-0"}`}
    >
      <div className="pointer-events-none absolute inset-2 rounded-sm border border-white/50" />
      <div className="pointer-events-none absolute inset-x-6 top-12 grid aspect-square place-items-center rounded-full bg-white/35 text-4xl font-black text-current/35">
        {card.name.slice(0, 1)}
      </div>
      <img
        src={card.asset}
        alt=""
        className="pointer-events-none absolute inset-x-7 top-14 h-20 w-[calc(100%-3.5rem)] object-contain"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <span className={`rounded-sm px-2 py-1 text-[10px] font-black uppercase tracking-normal ${style.badge}`}>
          {style.label}
        </span>
        {card.value ? <span className="text-2xl font-black text-current">{card.value}</span> : null}
      </div>
      <div className="relative">
        <strong className="block text-balance text-lg font-black leading-tight sm:text-xl">{card.name}</strong>
        <span className="mt-2 block text-sm font-medium leading-snug text-current/75">{card.description}</span>
      </div>
    </button>
  );
}
