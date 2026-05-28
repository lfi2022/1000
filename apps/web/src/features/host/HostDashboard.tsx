import { QRCodeSVG } from "qrcode.react";
import type { PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, ProgressBar } from "@road-party/ui";
import { PhaserGame } from "../../phaser/PhaserGame";

type HostDashboardProps = {
  room: RoomPublicState;
  game?: PublicGameState | undefined;
  joinUrl: string;
  onStart: () => void;
  onAddBot: (count?: number) => void;
};

export function HostDashboard({ room, game, joinUrl, onStart, onAddBot }: HostDashboardProps) {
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
    <div className="grid min-h-screen grid-cols-1 bg-[#10141f] text-white xl:grid-cols-[380px_1fr]">
      <aside className="border-b border-white/10 bg-[#151b29] p-4 sm:p-5 xl:border-b-0 xl:border-r">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-normal text-slate-400">Salon</p>
            <h1 className="text-5xl font-black tracking-normal">{room.code}</h1>
          </div>
          <span className="rounded-md bg-emerald-400 px-3 py-1 text-sm font-bold text-slate-950">{room.variant.mode}</span>
        </div>

        <div className="mx-auto mt-5 max-w-64 rounded-md bg-white p-3 xl:max-w-none">
          <QRCodeSVG value={joinUrl} className="h-full w-full" />
        </div>
        <p className="mt-3 break-all text-sm text-slate-300">{joinUrl}</p>

        <div className="mt-5 grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
          <Button className="w-full" disabled={!canStart} onClick={onStart}>
            Demarrer
          </Button>
          <Button className="w-full" variant="secondary" disabled={room.phase !== "lobby"} onClick={() => onAddBot(1)}>
            Ajouter une IA
          </Button>
          <Button
            className="w-full"
            variant="ghost"
            disabled={room.phase !== "lobby" || missingPlayers === 0}
            onClick={() => onAddBot(missingPlayers)}
          >
            Completer avec IA
          </Button>
        </div>

        <div className="mt-4 rounded-md border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-300">
          {room.phase === "lobby"
            ? `${room.players.length}/${room.variant.minPlayers} joueurs minimum. ${
                canStart ? "La partie peut demarrer." : "En attente de joueurs."
              }`
            : `Partie ${room.phase}`}
        </div>

        {room.players.length === 0 ? (
          <div className="mt-7 rounded-md border border-dashed border-white/15 p-4 text-sm text-slate-400">
            Aucun joueur connecte. Scanne le QR code ou ajoute une IA.
          </div>
        ) : null}

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {room.players.map((player) => (
            <div key={player.id} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center justify-between gap-3">
                <strong>{player.name}{player.isBot ? " - IA" : ""}</strong>
                <span className={player.connected ? "text-emerald-300" : "text-rose-300"}>
                  {player.connected ? "connecte" : "hors ligne"}
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={player.distance} max={target} />
              </div>
              <div className="mt-2 flex justify-between text-sm text-slate-400">
                <span>{player.distance} km</span>
                <span>{player.handCount} cartes</span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <section className="relative min-h-[62vh] xl:min-h-screen">
        <PhaserGame game={boardGame} />
        <div className="absolute right-5 top-5 rounded-md border border-white/10 bg-slate-950/80 p-4 backdrop-blur">
          <p className="text-sm text-slate-400">Statut</p>
          <p className="text-lg font-bold">
            {game?.players.find((player) => player.id === game.currentPlayerId)?.name ??
              (room.phase === "lobby" ? "Lobby" : "En attente")}
          </p>
          <p className="mt-2 text-sm text-slate-300">Meteo: {game?.weather ?? "clear"}</p>
        </div>
        <div className="absolute bottom-5 left-5 right-5 grid max-h-48 gap-2 overflow-auto">
          {(game?.log ?? []).slice(0, 5).map((event) => (
            <div key={`${event.type}-${event.at}`} className="rounded-md bg-slate-950/70 px-3 py-2 text-sm text-slate-200">
              {event.type}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
