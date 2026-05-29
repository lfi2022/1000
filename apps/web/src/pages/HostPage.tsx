import { useEffect, useMemo, useState } from "react";
import type { PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, LoadingScreen } from "@road-party/ui";
import { BrandMark, brand } from "../features/brand/BrandMark";
import { ConnectionGate } from "../features/game/ConnectionGate";
import { HostDashboard } from "../features/host/HostDashboard";
import { uiText } from "../i18n/fr";
import { useSocket } from "../socket/useSocket";

export function HostPage() {
  const { socket, connected, connectionError } = useSocket();
  const [room, setRoom] = useState<RoomPublicState>();
  const [game, setGame] = useState<PublicGameState>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    socket.on("room:updated", setRoom);
    socket.on("game:state", setGame);
    socket.on("error:message", (payload) => setError(payload.message));
    return () => {
      socket.off("room:updated", setRoom);
      socket.off("game:state", setGame);
    };
  }, [socket]);

  const joinUrl = useMemo(() => {
    if (!room) return "";
    return `${window.location.origin}/join/${room.code}`;
  }, [room]);

  function createRoom() {
    socket.emit("room:create", {}, (response) => {
      if (!response.ok) setError(response.error);
      else setRoom(response.room);
    });
  }

  function startGame() {
    if (room) socket.emit("game:start", { roomCode: room.code });
  }

  function restartGame() {
    if (room) socket.emit("game:restart", { roomCode: room.code });
  }

  function addBot(count = 1) {
    if (room) socket.emit("room:add-bot", { roomCode: room.code, count });
  }

  if (!connected && connectionError) return <ConnectionGate message={connectionError} onRetry={() => socket.connect()} />;
  if (!connected) return <LoadingScreen />;

  if (!room) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#050914] px-5 text-white">
        <section className="w-full max-w-xl">
          <BrandMark className="mb-5" />
          <h1 className="text-4xl font-black">{uiText.createGame}</h1>
          <p className="mt-2 font-bold text-[#7cff2f]">{brand.slogan}</p>
          <div className="mt-6 rounded-md border border-[#00d5ff]/70 bg-[#101a31] p-4 shadow-[0_0_24px_rgba(0,213,255,0.18)]">
            <strong>Classique</strong>
            <p className="mt-1 text-sm text-[#cfe8ff]">2-4 joueurs, objectif 1000 km, deck de base.</p>
          </div>
          {error ? <p className="mt-4 text-[#ff8c84]">{error}</p> : null}
          <Button className="mt-6 w-full" onClick={createRoom}>
            {uiText.createRoom}
          </Button>
        </section>
      </main>
    );
  }

  return <HostDashboard room={room} game={game} joinUrl={joinUrl} onStart={startGame} onRestart={restartGame} onAddBot={addBot} />;
}
