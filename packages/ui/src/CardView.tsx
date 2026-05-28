import { useState } from "react";
import type { Card } from "@road-party/shared";

const typeStyle: Record<Card["type"], { shell: string; badge: string; label: string; glow: string }> = {
  distance: {
    shell: "border-[#00d5ff] bg-[#07111f] text-white shadow-[0_0_26px_rgba(0,213,255,0.28)]",
    badge: "bg-[#00d5ff] text-[#03101d]",
    label: "Distance",
    glow: "from-[#00d5ff]/25",
  },
  attack: {
    shell: "border-[#ff3d2e] bg-[#180608] text-white shadow-[0_0_26px_rgba(255,61,46,0.28)]",
    badge: "bg-[#ff3d2e] text-white",
    label: "Danger",
    glow: "from-[#ff3d2e]/25",
  },
  defense: {
    shell: "border-[#7cff2f] bg-[#071606] text-white shadow-[0_0_26px_rgba(124,255,47,0.25)]",
    badge: "bg-[#7cff2f] text-[#071606]",
    label: "Réparation",
    glow: "from-[#7cff2f]/25",
  },
  immunity: {
    shell: "border-[#ffd447] bg-[#171104] text-white shadow-[0_0_30px_rgba(255,212,71,0.3)]",
    badge: "bg-[#ffd447] text-[#1a1200]",
    label: "Bouclier",
    glow: "from-[#ffd447]/25",
  },
};

type CardViewProps = {
  card: Card;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onClick?: () => void;
};

export function CardView({ card, selected = false, disabled = false, compact = false, onClick }: CardViewProps) {
  const style = typeStyle[card.type];
  const [assetFailed, setAssetFailed] = useState(false);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group relative flex aspect-[2.35/3.35] w-full flex-col justify-between overflow-hidden rounded-lg border-2 text-left transition ${
        compact ? "min-h-0" : "min-h-40"
      } ${style.shell} ${
        selected ? "ring-4 ring-white/70" : ""
      } ${disabled ? "opacity-50" : "hover:-translate-y-1 hover:scale-[1.01] active:translate-y-0"}`}
    >
      {!assetFailed ? (
        <img
          src={card.asset}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={() => setAssetFailed(true)}
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${style.glow} via-[#081426] to-black`} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-black/20" />
      <div className="absolute inset-2 rounded-md border border-white/65 shadow-[inset_0_0_18px_rgba(255,255,255,0.22)]" />

      <div className={`relative flex items-start justify-between gap-2 ${compact ? "p-1.5" : "p-3"}`}>
        <span className={`rounded-sm px-2 py-1 font-black uppercase tracking-normal shadow ${compact ? "text-[8px]" : "text-[10px]"} ${style.badge}`}>
          {style.label}
        </span>
        {card.value ? (
          <span className={`rounded-sm bg-black/70 px-2 py-1 font-black text-white shadow ${compact ? "text-sm" : "text-xl"}`}>{card.value}</span>
        ) : null}
      </div>

      <div className={`relative ${compact ? "p-1.5 pt-7" : "p-3 pt-14"}`}>
        {assetFailed ? (
          <>
            <strong className={`block text-balance font-black leading-tight text-white ${compact ? "text-[11px]" : "text-xl sm:text-2xl"}`}>{card.name}</strong>
            {!compact ? <span className="mt-2 block text-sm font-medium leading-snug text-white/75">{card.description}</span> : null}
          </>
        ) : (
          <span className="sr-only">
            {card.name}. {card.description}
          </span>
        )}
      </div>
    </button>
  );
}
