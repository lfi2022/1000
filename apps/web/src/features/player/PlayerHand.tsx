import type { Card, PlayerStatus, PrivatePlayerState, PublicGameState } from "@road-party/shared";
import { Button, CardView } from "@road-party/ui";
import { useState } from "react";
import { eventLabel, uiText } from "../../i18n/fr";
import { BrandMark } from "../brand/BrandMark";

type PlayerHandProps = {
  game?: PublicGameState | undefined;
  privateState?: PrivatePlayerState | undefined;
  onDiscard: (cardId: string) => void;
  onPlay: (cardId: string, targetPlayerId?: string) => void;
};

export function PlayerHand({ game, privateState, onDiscard, onPlay }: PlayerHandProps) {
  const [pendingAttack, setPendingAttack] = useState<Card>();
  const isTurn = privateState?.canAct ?? false;
  const opponents = game?.players.filter((player) => player.id !== privateState?.playerId) ?? [];
  const currentPlayer = game?.players.find((player) => player.id === privateState?.playerId);
  const isStopped = currentPlayer?.status.includes("stopped") ?? false;

  function canUseCard(card: Card): boolean {
    if (!isTurn || !currentPlayer) return false;
    const repairsCurrentStatus = card.effect ? currentPlayer.status.includes(card.effect as PlayerStatus) : false;
    const isBlocked = currentPlayer.status.some((status) => status !== "speed-limited");
    if (isBlocked && !repairsCurrentStatus) return false;
    if (card.type === "defense") return repairsCurrentStatus;
    if (card.type === "immunity" && card.effect && currentPlayer.immunities.includes(card.effect)) return false;
    if (card.type === "distance") {
      if (currentPlayer.status.includes("stopped") && !currentPlayer.immunities.includes("stopped")) return false;
      if (currentPlayer.status.some((status) => status !== "speed-limited")) return false;
      if (currentPlayer.status.includes("speed-limited") && (card.value ?? 0) > 50) return false;
    }
    if (card.type === "attack") {
      return opponents.some((player) => {
        const alreadyHit = card.effect ? player.status.includes(card.effect as PlayerStatus) : false;
        const protectedTarget = card.effect ? player.immunities.includes(card.effect) : false;
        return !alreadyHit && !protectedTarget;
      });
    }
    return true;
  }

  function playCard(card: Card) {
    if (!canUseCard(card)) return;
    if (card.type === "attack") {
      setPendingAttack(card);
      return;
    }
    onPlay(card.id);
  }

  function chooseTarget(targetPlayerId: string) {
    if (!pendingAttack) return;
    onPlay(pendingAttack.id, targetPlayerId);
    setPendingAttack(undefined);
  }

  return (
    <section className="min-h-screen bg-[#050914] px-3 py-4 text-white sm:px-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <BrandMark compact className="basis-full" />
        <div>
          <p className="text-sm text-[#8eb8ff]">Salon {game?.roomCode}</p>
          <h1 className="text-2xl font-black">{isTurn ? uiText.yourTurn : uiText.waiting}</h1>
          <p className="mt-1 text-sm text-[#cfe8ff]">{isStopped ? uiText.blockedLane : uiText.freeLane}</p>
        </div>
        <div className="rounded-md bg-[#101a31] px-3 py-2 text-sm shadow-sm ring-1 ring-[#2b7cff]/60">{game?.roomCode}</div>
      </header>

      <div className="mt-4 rounded-md border border-[#2b7cff]/60 bg-[#101a31] p-3 text-sm text-[#cfe8ff] sm:max-w-md">
        La pioche est automatique au debut de ton tour. Joue une carte utile ou defausse pour passer au joueur suivant.
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {privateState?.hand.map((card) => {
          const canPlay = canUseCard(card);
          return (
            <div key={card.id} className="space-y-2">
              <CardView card={card} disabled={!canPlay} selected={pendingAttack?.id === card.id} onClick={() => playCard(card)} />
              <Button className="w-full" variant="ghost" disabled={!isTurn} onClick={() => onDiscard(card.id)}>
                {uiText.discard}
              </Button>
            </div>
          );
        })}
      </div>

      {game?.log.length ? (
        <section className="mt-6 rounded-md border border-[#2b7cff]/50 bg-[#081426] p-3 shadow-[0_0_20px_rgba(0,213,255,0.12)]">
          <h2 className="text-sm font-bold uppercase tracking-normal text-[#8eb8ff]">Dernieres actions</h2>
          <div className="mt-3 grid gap-2">
            {game.log.slice(0, 5).map((event) => (
              <p key={`${event.type}-${event.at}`} className="rounded-md bg-[#101a31] px-3 py-2 text-sm text-[#cfe8ff]">
                {eventLabel(event, game.players)}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {pendingAttack ? (
        <div className="fixed inset-0 z-20 grid place-items-end bg-black/60 p-3 sm:place-items-center">
          <section className="w-full max-w-md rounded-md border border-[#ff3d2e]/70 bg-[#101a31] p-4 text-white shadow-2xl">
            <p className="text-sm font-semibold uppercase tracking-normal text-[#ff8c84]">{uiText.chooseTarget}</p>
            <h2 className="mt-1 text-2xl font-black">{pendingAttack.name}</h2>
            <div className="mt-4 grid gap-2">
              {opponents.map((player) => {
                const alreadyHit = pendingAttack.effect ? player.status.includes(pendingAttack.effect as PlayerStatus) : false;
                const protectedTarget = pendingAttack.effect ? player.immunities.includes(pendingAttack.effect) : false;
                return (
                  <Button
                    key={player.id}
                    variant={alreadyHit || protectedTarget ? "ghost" : "secondary"}
                    disabled={alreadyHit || protectedTarget}
                    onClick={() => chooseTarget(player.id)}
                  >
                    {player.name}
                    {alreadyHit ? " - deja touche" : ""}
                    {protectedTarget ? " - protege" : ""}
                  </Button>
                );
              })}
            </div>
            <Button className="mt-4 w-full" variant="ghost" onClick={() => setPendingAttack(undefined)}>
              {uiText.cancel}
            </Button>
          </section>
        </div>
      ) : null}
    </section>
  );
}
