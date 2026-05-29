import type { Card, PlayerStatus, PrivatePlayerState, PublicGameState } from "@road-party/shared";
import { Button, CardView } from "@road-party/ui";
import { useState } from "react";
import { eventLabel, playerImmunityList, playerStateTone, playerStatusList, uiText } from "../../i18n/fr";
import { BrandMark } from "../brand/BrandMark";

type PlayerHandProps = {
  game?: PublicGameState | undefined;
  privateState?: PrivatePlayerState | undefined;
  onDiscard: (cardId: string) => void;
  onPlay: (cardId: string, targetPlayerId?: string) => void;
  onCounter: (cardId: string) => void;
  onDeclineCounter: () => void;
};

export function PlayerHand({ game, privateState, onDiscard, onPlay, onCounter, onDeclineCounter }: PlayerHandProps) {
  const [pendingAttack, setPendingAttack] = useState<Card>();
  const isTurn = privateState?.canAct ?? false;
  const opponents = game?.players.filter((player) => player.id !== privateState?.playerId) ?? [];
  const currentPlayer = game?.players.find((player) => player.id === privateState?.playerId);
  const isStopped = currentPlayer?.status.includes("stopped") ?? false;
  const counterCard = privateState?.canCounter
    ? privateState.hand.find((card) => card.id === game?.pendingCounter?.immunityCardId)
    : undefined;

  function canUseCard(card: Card): boolean {
    if (!isTurn || !currentPlayer) return false;
    const repairsCurrentStatus = card.effect ? currentPlayer.status.includes(card.effect as PlayerStatus) : false;
    const isBlocked = currentPlayer.status.some((status) => status !== "speed-limited");
    if (card.type === "defense") return repairsCurrentStatus;
    if (card.type === "immunity" && card.effect && currentPlayer.immunities.includes(card.effect)) return false;
    if (card.type === "immunity" && currentPlayer.distance + 100 > (game?.variants.targetDistance ?? 1000)) return false;
    if (card.type === "immunity") return true;
    if (card.type === "attack") {
      return opponents.some((player) => {
        const alreadyHit = card.effect ? player.status.includes(card.effect as PlayerStatus) : false;
        const protectedTarget = card.effect ? playerProtectedAgainst(player, card.effect) : false;
        return !alreadyHit && !protectedTarget;
      });
    }
    if (isBlocked && !repairsCurrentStatus) return false;
    if (card.type === "distance") {
      if (currentPlayer.status.includes("stopped") && !currentPlayer.immunities.includes("stopped")) return false;
      if (currentPlayer.status.some((status) => status !== "speed-limited")) return false;
      if (currentPlayer.status.includes("speed-limited") && !playerProtectedAgainst(currentPlayer, "speed-limited") && (card.value ?? 0) > 50) return false;
      if (currentPlayer.distance + (card.value ?? 0) > (game?.variants.targetDistance ?? 1000)) return false;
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
      <div className="fixed inset-0 z-30 grid place-items-center bg-[#050914] px-6 text-center text-white landscape:hidden">
        <div>
          <BrandMark compact className="mb-5 justify-center" />
          <h1 className="text-2xl font-black">Passe ton telephone en paysage</h1>
          <p className="mt-3 text-sm text-[#cfe8ff]">La main est optimisee pour afficher tes 7 cartes sur une seule ligne.</p>
        </div>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <BrandMark compact className="basis-full sm:basis-auto" />
        <div>
          <p className="text-sm text-[#8eb8ff]">Salon {game?.roomCode}</p>
          <h1 className="text-2xl font-black">{isTurn ? uiText.yourTurn : uiText.waiting}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {playerStatusList(currentPlayer).map((status) => (
              <span key={status} className={`rounded-sm border px-2 py-1 text-xs font-black uppercase ${playerStateTone(currentPlayer)}`}>
                {status}
              </span>
            ))}
            {playerImmunityList(currentPlayer).map((immunity) => (
              <span key={immunity} className="rounded-sm border border-[#ffd447]/70 bg-[#2a2108] px-2 py-1 text-xs font-black uppercase text-[#ffe58a]">
                Atout: {immunity}
              </span>
            ))}
            <p className="text-sm text-[#cfe8ff]">{isStopped ? uiText.blockedLane : uiText.freeLane}</p>
          </div>
        </div>
        <div className="rounded-md bg-[#101a31] px-3 py-2 text-sm shadow-sm ring-1 ring-[#2b7cff]/60">
          <p>{game?.roomCode}</p>
          <p className="text-[#ffd447]">{currentPlayer?.distance ?? 0} bornes</p>
        </div>
      </header>

      {game?.phase === "ended" && game.winnerId ? (
        <div className="mt-4 rounded-md border border-[#ffd447]/80 bg-[#2a2108] p-3 text-center text-[#ffe58a]">
          <p className="text-sm font-black uppercase">Fin de partie</p>
          <p className="text-xl font-black">{game.players.find((player) => player.id === game.winnerId)?.name ?? "Un joueur"} atteint 1000 km</p>
        </div>
      ) : null}

      {privateState?.canCounter && game?.pendingCounter && counterCard ? (
        <section className="mt-4 rounded-md border border-[#ffd447]/80 bg-[#2a2108] p-3 text-[#ffe58a] shadow-[0_0_24px_rgba(255,212,71,0.18)]">
          <p className="text-xs font-black uppercase">Coup fourre disponible</p>
          <h2 className="mt-1 text-xl font-black">
            Contrer {game.pendingCounter.attackCard.name} avec {counterCard.name}
          </h2>
          <p className="mt-1 text-sm">Si tu contres maintenant, tu gagnes 300 bornes et tu repioches pour revenir a 6 cartes.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button onClick={() => onCounter(counterCard.id)}>Contrer</Button>
            <Button variant="ghost" onClick={onDeclineCounter}>Laisser passer</Button>
          </div>
        </section>
      ) : null}

      <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
        {privateState?.hand.map((card) => {
          const canPlay = canUseCard(card);
          return (
            <div key={card.id} className="min-w-0 space-y-1">
              <CardView card={card} compact disabled={!canPlay} selected={pendingAttack?.id === card.id} onClick={() => playCard(card)} />
              <Button className="min-h-0 w-full px-1 py-1 text-[10px] sm:text-xs" variant="ghost" disabled={!isTurn} onClick={() => onDiscard(card.id)}>
                {uiText.discard}
              </Button>
            </div>
          );
        })}
      </div>

      {game?.log.length ? (
        <section className="mt-4 rounded-md border border-[#2b7cff]/50 bg-[#081426] p-3 shadow-[0_0_20px_rgba(0,213,255,0.12)]">
          <h2 className="text-sm font-bold uppercase tracking-normal text-[#8eb8ff]">Dernieres actions</h2>
          <div className="mt-2 grid gap-1.5">
            {game.log.slice(0, 5).map((event) => (
              <p key={`${event.type}-${event.at}`} className="rounded-md bg-[#101a31] px-3 py-1.5 text-xs text-[#cfe8ff] sm:text-sm">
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
                const protectedTarget = pendingAttack.effect ? playerProtectedAgainst(player, pendingAttack.effect) : false;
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

function playerProtectedAgainst(player: { immunities: string[] }, effect: string): boolean {
  return player.immunities.some((immunity) => immunity === effect || (immunity === "stopped" && effect === "speed-limited"));
}
