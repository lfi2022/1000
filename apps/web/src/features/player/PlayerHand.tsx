import type { Card, PlayerStatus, PrivatePlayerState, PublicGameState } from "@road-party/shared";
import { Button, CardView } from "@road-party/ui";
import { useState } from "react";
import { BrandMark } from "../brand/BrandMark";
import { uiText, weatherLabel } from "../../i18n/fr";

type PlayerHandProps = {
  game?: PublicGameState | undefined;
  privateState?: PrivatePlayerState | undefined;
  onDraw: () => void;
  onEndTurn: () => void;
  onDiscard: (cardId: string) => void;
  onPlay: (cardId: string, targetPlayerId?: string) => void;
};

export function PlayerHand({ game, privateState, onDraw, onEndTurn, onDiscard, onPlay }: PlayerHandProps) {
  const [pendingAttack, setPendingAttack] = useState<Card>();
  const isTurn = privateState?.canAct ?? false;
  const opponents = game?.players.filter((player) => player.id !== privateState?.playerId) ?? [];
  const currentPlayer = game?.players.find((player) => player.id === privateState?.playerId);
  const isStopped = currentPlayer?.status.includes("stopped") ?? false;

  function playCard(card: Card) {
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
    <section className="min-h-screen bg-[#f8f3e8] px-3 py-4 text-[#3b2a1b] sm:px-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <BrandMark compact className="basis-full" />
        <div>
          <p className="text-sm text-[#6d563c]">Salon {game?.roomCode}</p>
          <h1 className="text-2xl font-black">{isTurn ? uiText.yourTurn : uiText.waiting}</h1>
          <p className="mt-1 text-sm text-[#6d563c]">
            {isStopped ? uiText.blockedLane : uiText.freeLane}
          </p>
        </div>
        <div className="rounded-md bg-[#fff8ea] px-3 py-2 text-sm shadow-sm ring-1 ring-[#e4cfa5]">
          {weatherLabel[game?.weather ?? "clear"]}
        </div>
      </header>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
        <Button disabled={!isTurn} onClick={onDraw}>{uiText.draw}</Button>
        <Button disabled={!isTurn} variant="secondary" onClick={onEndTurn}>{uiText.endTurn}</Button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {privateState?.hand.map((card) => (
          <div key={card.id} className="space-y-2">
            <CardView card={card} disabled={!isTurn} selected={pendingAttack?.id === card.id} onClick={() => playCard(card)} />
            <Button className="w-full" variant="ghost" disabled={!isTurn} onClick={() => onDiscard(card.id)}>
              {uiText.discard}
            </Button>
          </div>
        ))}
      </div>

      {pendingAttack ? (
        <div className="fixed inset-0 z-20 grid place-items-end bg-black/60 p-3 sm:place-items-center">
          <section className="w-full max-w-md rounded-md border border-[#e4cfa5] bg-[#fff8ea] p-4 text-[#3b2a1b] shadow-2xl">
            <p className="text-sm font-semibold uppercase tracking-normal text-[#b94135]">{uiText.chooseTarget}</p>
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
                    {alreadyHit ? " - déjà touché" : ""}
                    {protectedTarget ? " - protégé" : ""}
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
