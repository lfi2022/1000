import type { PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, ProgressBar } from "@road-party/ui";
import { BrandMark, brand } from "../brand/BrandMark";
import { eventLabel, phaseLabel, playerImmunityList, playerStateLabel, playerStateTone, playerStatusList, uiText, variantLabel } from "../../i18n/fr";
import { PhaserGame } from "../../phaser/PhaserGame";

type HostDashboardProps = {
  room: RoomPublicState;
  game?: PublicGameState | undefined;
  joinUrl: string;
  onStart: () => void;
  onRestart: () => void;
  onAddBot: (count?: number) => void;
};

export function HostDashboard({ room, game, joinUrl, onStart, onRestart, onAddBot }: HostDashboardProps) {
  const target = game?.variants.targetDistance ?? room.variant.targetDistance;
  const canStart = room.players.length >= room.variant.minPlayers && room.phase === "lobby";
  const missingPlayers = Math.max(0, room.variant.minPlayers - room.players.length);
  const boardGame: PublicGameState =
    game ??
    {
      id: room.id,
      roomCode: room.code,
      phase: room.phase,
      players: room.players,
      deckCount: 0,
      direction: 1,
      variants: room.variant,
      weather: "clear",
      log: [],
    };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#050914] text-white xl:grid-cols-[380px_1fr]">
      <aside className="border-b border-[#2b7cff]/50 bg-[#081426] p-4 shadow-[0_0_24px_rgba(0,213,255,0.12)] sm:p-5 xl:border-b-0 xl:border-r">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandMark compact className="basis-full" />
          <div>
            <p className="text-sm uppercase tracking-normal text-[#8eb8ff]">Salon</p>
            <h1 className="text-5xl font-black tracking-normal">{room.code}</h1>
          </div>
          <span className="rounded-md bg-[#ffd447] px-3 py-1 text-sm font-bold text-[#1a1200] shadow-[0_0_18px_rgba(255,212,71,0.28)]">
            {variantLabel[room.variant.mode]}
          </span>
        </div>

        <div className="mt-5 rounded-md border border-[#00d5ff]/60 bg-[#101a31] p-4 shadow-[0_0_20px_rgba(0,213,255,0.16)]">
          <p className="text-sm font-semibold uppercase tracking-normal text-[#8eb8ff]">{uiText.phoneConnection}</p>
          <p className="mt-1 text-4xl font-black tracking-normal">{room.code}</p>
          <p className="mt-2 text-sm text-[#cfe8ff]">{uiText.openJoin}</p>
        </div>
        <p className="mt-3 break-all text-sm text-[#8eb8ff]">{joinUrl}</p>
        <p className="mt-2 text-sm font-bold text-[#7cff2f]">{brand.slogan}</p>

        <div className="mt-5 grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
          <Button className="w-full" disabled={!canStart} onClick={onStart}>
            {uiText.start}
          </Button>
          <Button className="w-full" variant="secondary" disabled={game?.phase !== "ended"} onClick={onRestart}>
            Relancer
          </Button>
          <Button className="w-full" variant="secondary" disabled={room.phase !== "lobby"} onClick={() => onAddBot(1)}>
            {uiText.addBot}
          </Button>
          <Button
            className="w-full"
            variant="ghost"
            disabled={room.phase !== "lobby" || missingPlayers === 0}
            onClick={() => onAddBot(missingPlayers)}
          >
            {uiText.fillWithBots}
          </Button>
        </div>

        <div className="mt-4 rounded-md border border-[#2b7cff]/50 bg-[#101a31] p-3 text-sm text-[#cfe8ff]">
          {room.phase === "lobby"
            ? `${room.players.length}/${room.variant.minPlayers} joueurs minimum. ${
                canStart ? "La partie peut démarrer." : uiText.waitingPlayers
              }`
            : phaseLabel[room.phase]}
        </div>

        {room.players.length === 0 ? (
          <div className="mt-7 rounded-md border border-dashed border-[#2b7cff]/70 p-4 text-sm text-[#cfe8ff]">
            {uiText.noPlayers}
          </div>
        ) : null}

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {room.players.map((player) => (
            <div key={player.id} className="rounded-md border border-[#2b7cff]/50 bg-[#101a31] p-3 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <strong>{player.name}{player.isBot ? " - IA" : ""}</strong>
                <span className={player.connected ? "text-[#7cff2f]" : "text-[#ff8c84]"}>
                  {player.connected ? uiText.connected : uiText.offline}
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={player.distance} max={target} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-sm text-[#cfe8ff]">
                <span>{player.distance} km</span>
                <span className={`rounded-sm border px-2 py-1 text-xs font-black uppercase ${playerStateTone(player)}`}>
                  {playerStateLabel(player)}
                </span>
                <span>{player.handCount} cartes</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {playerStatusList(player).map((status) => (
                  <span key={status} className={`rounded-sm border px-2 py-0.5 text-[10px] font-bold uppercase ${playerStateTone(player)}`}>
                    {status}
                  </span>
                ))}
                {playerImmunityList(player).map((immunity) => (
                  <span key={immunity} className="rounded-sm border border-[#ffd447]/70 bg-[#2a2108] px-2 py-0.5 text-[10px] font-bold uppercase text-[#ffe58a]">
                    Atout: {immunity}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      <section className="relative min-h-[62vh] xl:min-h-screen">
        <PhaserGame game={boardGame} />
        <div className="absolute right-5 top-5 rounded-md border border-[#00d5ff]/50 bg-[#081426]/90 p-4 shadow-[0_0_20px_rgba(0,213,255,0.18)] backdrop-blur">
          <p className="text-sm text-[#8eb8ff]">{uiText.status}</p>
          <p className="text-lg font-bold">
            {game?.players.find((player) => player.id === game.currentPlayerId)?.name ??
              (room.phase === "lobby" ? phaseLabel.lobby : uiText.waiting)}
          </p>
          {game ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {playerStatusList(game.players.find((player) => player.id === game.currentPlayerId)).map((status) => (
                <span key={status} className={`rounded-sm border px-2 py-1 text-xs font-black uppercase ${playerStateTone(game.players.find((player) => player.id === game.currentPlayerId))}`}>
                  {status}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        {game?.phase === "ended" && game.winnerId ? (
          <div className="absolute inset-0 z-10 grid place-items-center bg-black/65 p-6 text-center backdrop-blur-sm">
            <div className="rounded-md border border-[#ffd447]/80 bg-[#081426]/95 p-6 shadow-[0_0_36px_rgba(255,212,71,0.28)]">
              <p className="text-sm font-black uppercase text-[#ffd447]">Fin de partie</p>
              <h2 className="mt-2 text-4xl font-black">
                {game.players.find((player) => player.id === game.winnerId)?.name ?? "Un joueur"} atteint 1000 km
              </h2>
            </div>
          </div>
        ) : null}
        <div className="absolute bottom-5 left-5 right-5 grid max-h-48 gap-2 overflow-auto">
          {(game?.log ?? []).slice(0, 7).map((event) => (
            <div key={`${event.type}-${event.at}`} className="rounded-md border border-[#2b7cff]/40 bg-[#081426]/90 px-3 py-2 text-sm text-white shadow-sm">
              {eventLabel(event, game?.players ?? room.players)}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
