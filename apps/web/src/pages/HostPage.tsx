import { useEffect, useMemo, useState } from "react";
import type { PublicGameState, RoomPublicState, VariantMode } from "@road-party/shared";
import { Button, LoadingScreen } from "@road-party/ui";
import { BrandMark, brand } from "../features/brand/BrandMark";
import { ConnectionGate } from "../features/game/ConnectionGate";
import { variants } from "../features/game/variants";
import { HostDashboard } from "../features/host/HostDashboard";
import { uiText, variantLabel } from "../i18n/fr";
import { useSocket } from "../socket/useSocket";

export function HostPage() {
  const { socket, connected, connectionError } = useSocket();
  const [room, setRoom] = useState<RoomPublicState>();
  const [game, setGame] = useState<PublicGameState>();
  const [variantMode, setVariantMode] = useState<VariantMode>("classic");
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
    socket.emit("room:create", { variantMode }, (response) => {
      if (!response.ok) setError(response.error);
      else setRoom(response.room);
    });
  }

  function startGame() {
    if (room) socket.emit("game:start", { roomCode: room.code });
  }

  function addBot(count = 1) {
    if (room) socket.emit("room:add-bot", { roomCode: room.code, count });
  }

  if (!connected && connectionError) return <ConnectionGate message={connectionError} onRetry={() => socket.connect()} />;
  if (!connected) return <LoadingScreen />;

  if (!room) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f3e8] px-5 text-[#3b2a1b]">
        <section className="w-full max-w-xl">
          <BrandMark className="mb-5" />
          <h1 className="text-4xl font-black">{uiText.createGame}</h1>
          <p className="mt-2 font-bold text-[#d56b1f]">{brand.slogan}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {variants.map((variant) => (
              <button
                key={variant.mode}
                type="button"
                onClick={() => setVariantMode(variant.mode)}
                className={`rounded-md border p-4 text-left capitalize ${
                  variantMode === variant.mode ? "border-[#2f8f5b] bg-[#e7f4d7]" : "border-[#e4cfa5] bg-[#fff8ea]"
                }`}
              >
                <strong>{variantLabel[variant.mode]}</strong>
                <p className="mt-1 text-sm text-[#6d563c]">
                  {variant.minPlayers}-{variant.maxPlayers} joueurs
                </p>
              </button>
            ))}
          </div>
          {error ? <p className="mt-4 text-[#b94135]">{error}</p> : null}
          <Button className="mt-6 w-full" onClick={createRoom}>
            {uiText.createRoom}
          </Button>
        </section>
      </main>
    );
  }

  return <HostDashboard room={room} game={game} joinUrl={joinUrl} onStart={startGame} onAddBot={addBot} />;
}
