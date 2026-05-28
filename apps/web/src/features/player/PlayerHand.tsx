import type { PrivatePlayerState, PublicGameState } from "@road-party/shared";
import { Button, CardView } from "@road-party/ui";
import { useState } from "react";

type PlayerHandProps = {
  game?: PublicGameState | undefined;
  privateState?: PrivatePlayerState | undefined;
  onDraw: () => void;
  onEndTurn: () => void;
  onDiscard: (cardId: string) => void;
  onPlay: (cardId: string, targetPlayerId?: string) => void;
};

export function PlayerHand({ game, privateState, onDraw, onEndTurn, onDiscard, onPlay }: PlayerHandProps) {
  const [targetPlayerId, setTargetPlayerId] = useState<string>("");
  const isTurn = privateState?.canAct ?? false;
  const opponents = game?.players.filter((player) => player.id !== privateState?.playerId) ?? [];
  const currentPlayer = game?.players.find((player) => player.id === privateState?.playerId);
  const isStopped = currentPlayer?.status.includes("stopped") ?? false;

  return (
    <section className="min-h-screen bg-[#10141f] px-3 py-4 text-white sm:px-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">Salon {game?.roomCode}</p>
          <h1 className="text-2xl font-black">{isTurn ? "A toi de jouer" : "En attente"}</h1>
          <p className="mt-1 text-sm text-slate-300">
            {isStopped ? "Feu rouge: pose un Feu vert avant les kilometres." : "Feu vert: les distances sont autorisees."}
          </p>
        </div>
        <div className="rounded-md bg-white/10 px-3 py-2 text-sm">{game?.weather ?? "clear"}</div>
      </header>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
        <Button disabled={!isTurn} onClick={onDraw}>Piocher</Button>
        <Button disabled={!isTurn} variant="secondary" onClick={onEndTurn}>Fin du tour</Button>
      </div>
      <label className="mt-5 block text-sm font-semibold text-slate-300" htmlFor="target">
        Cible
      </label>
      <select
        id="target"
        value={targetPlayerId}
        onChange={(event) => setTargetPlayerId(event.target.value)}
        className="mt-2 w-full rounded-md border border-white/10 bg-white/[0.06] px-3 py-3 text-white"
      >
        <option value="">Aucune</option>
        {opponents.map((player) => (
          <option key={player.id} value={player.id}>{player.name}</option>
        ))}
      </select>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {privateState?.hand.map((card) => (
          <div key={card.id} className="space-y-2">
            <CardView card={card} disabled={!isTurn} onClick={() => onPlay(card.id, targetPlayerId || undefined)} />
            <Button className="w-full" variant="ghost" disabled={!isTurn} onClick={() => onDiscard(card.id)}>
              Defausser
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
