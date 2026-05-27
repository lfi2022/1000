import { QRCodeSVG } from "qrcode.react";
import type { PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, ProgressBar } from "@road-party/ui";
import { PhaserGame } from "../../phaser/PhaserGame";

type HostDashboardProps = {
  room: RoomPublicState;
  game?: PublicGameState | undefined;
  joinUrl: string;
  onStart: () => void;
};

export function HostDashboard({ room, game, joinUrl, onStart }: HostDashboardProps) {
  const target = game?.variants.targetDistance ?? room.variant.targetDistance;
  const canStart = room.players.length >= room.variant.minPlayers && room.phase === "lobby";

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#10141f] text-white lg:grid-cols-[360px_1fr]">
      <aside className="border-r border-white/10 bg-[#151b29] p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-normal text-slate-400">Salon</p>
            <h1 className="text-5xl font-black tracking-normal">{room.code}</h1>
          </div>
          <span className="rounded-md bg-emerald-400 px-3 py-1 text-sm font-bold text-slate-950">{room.variant.mode}</span>
        </div>
        <div className="mt-5 rounded-md bg-white p-3">
          <QRCodeSVG value={joinUrl} className="h-full w-full" />
        </div>
        <p className="mt-3 break-all text-sm text-slate-300">{joinUrl}</p>
        <Button className="mt-5 w-full" disabled={!canStart} onClick={onStart}>
          Démarrer
        </Button>
        <div className="mt-7 space-y-3">
          {room.players.map((player) => (
            <div key={player.id} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center justify-between gap-3">
                <strong>{player.name}</strong>
                <span className={player.connected ? "text-emerald-300" : "text-rose-300"}>
                  {player.connected ? "connecté" : "hors ligne"}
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
      <section className="relative min-h-[60vh]">
        <PhaserGame game={game} />
        <div className="absolute right-5 top-5 rounded-md border border-white/10 bg-slate-950/80 p-4 backdrop-blur">
          <p className="text-sm text-slate-400">Tour</p>
          <p className="text-lg font-bold">
            {game?.players.find((player) => player.id === game.currentPlayerId)?.name ?? "En attente"}
          </p>
          <p className="mt-2 text-sm text-slate-300">Météo: {game?.weather ?? "clear"}</p>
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
