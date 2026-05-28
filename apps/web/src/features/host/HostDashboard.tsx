import type { PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, ProgressBar } from "@road-party/ui";
import { BrandMark, brand } from "../brand/BrandMark";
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
    <div className="grid min-h-screen grid-cols-1 bg-[#f8f3e8] text-[#3b2a1b] xl:grid-cols-[380px_1fr]">
      <aside className="border-b border-[#e4cfa5] bg-[#fff8ea] p-4 shadow-sm sm:p-5 xl:border-b-0 xl:border-r">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandMark compact className="basis-full" />
          <div>
            <p className="text-sm uppercase tracking-normal text-[#6d563c]">Salon</p>
            <h1 className="text-5xl font-black tracking-normal">{room.code}</h1>
          </div>
          <span className="rounded-md bg-[#ffe08a] px-3 py-1 text-sm font-bold text-[#4a3410]">{room.variant.mode}</span>
        </div>

        <div className="mt-5 rounded-md border border-[#e4cfa5] bg-[#f8f3e8] p-4">
          <p className="text-sm font-semibold uppercase tracking-normal text-[#6d563c]">Connexion telephone</p>
          <p className="mt-1 text-4xl font-black tracking-normal">{room.code}</p>
          <p className="mt-2 text-sm text-[#6d563c]">Ouvrir `/join/{room.code}` depuis le smartphone.</p>
        </div>
        <p className="mt-3 break-all text-sm text-[#6d563c]">{joinUrl}</p>
        <p className="mt-2 text-sm font-bold text-[#d56b1f]">{brand.slogan}</p>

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

        <div className="mt-4 rounded-md border border-[#e4cfa5] bg-[#f8f3e8] p-3 text-sm text-[#6d563c]">
          {room.phase === "lobby"
            ? `${room.players.length}/${room.variant.minPlayers} joueurs minimum. ${
                canStart ? "La partie peut demarrer." : "En attente de joueurs."
              }`
            : `Partie ${room.phase}`}
        </div>

        {room.players.length === 0 ? (
          <div className="mt-7 rounded-md border border-dashed border-[#c9aa72] p-4 text-sm text-[#6d563c]">
            Aucun joueur connecte. Scanne le QR code ou ajoute une IA.
          </div>
        ) : null}

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {room.players.map((player) => (
            <div key={player.id} className="rounded-md border border-[#e4cfa5] bg-[#f8f3e8] p-3 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <strong>{player.name}{player.isBot ? " - IA" : ""}</strong>
                <span className={player.connected ? "text-[#2f8f5b]" : "text-[#b94135]"}>
                  {player.connected ? "connecte" : "hors ligne"}
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={player.distance} max={target} />
              </div>
              <div className="mt-2 flex justify-between text-sm text-[#6d563c]">
                <span>{player.distance} km</span>
                <span>{player.handCount} cartes</span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <section className="relative min-h-[62vh] xl:min-h-screen">
        <PhaserGame game={boardGame} />
        <div className="absolute right-5 top-5 rounded-md border border-[#e4cfa5] bg-[#fff8ea]/90 p-4 shadow-sm backdrop-blur">
          <p className="text-sm text-[#6d563c]">Statut</p>
          <p className="text-lg font-bold">
            {game?.players.find((player) => player.id === game.currentPlayerId)?.name ??
              (room.phase === "lobby" ? "Lobby" : "En attente")}
          </p>
          <p className="mt-2 text-sm text-[#6d563c]">Meteo: {game?.weather ?? "clear"}</p>
        </div>
        <div className="absolute bottom-5 left-5 right-5 grid max-h-48 gap-2 overflow-auto">
          {(game?.log ?? []).slice(0, 5).map((event) => (
            <div key={`${event.type}-${event.at}`} className="rounded-md bg-[#fff8ea]/90 px-3 py-2 text-sm text-[#3b2a1b] shadow-sm">
              {event.type}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
