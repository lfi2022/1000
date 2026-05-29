import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import type { PrivatePlayerState, PublicGameState, RoomPublicState } from "@road-party/shared";
import { Button, LoadingScreen } from "@road-party/ui";
import { BrandMark, brand } from "../features/brand/BrandMark";
import { ConnectionGate } from "../features/game/ConnectionGate";
import { PlayerHand } from "../features/player/PlayerHand";
import { uiText } from "../i18n/fr";
import { useSocket } from "../socket/useSocket";

const tokenKey = "deadline-player-token";

export function JoinPage() {
  const { roomCode: routeRoomCode } = useParams();
  const { socket, connected, connectionError } = useSocket();
  const [roomCode, setRoomCode] = useState(routeRoomCode ?? "");
  const [name, setName] = useState("");
  const [room, setRoom] = useState<RoomPublicState>();
  const [game, setGame] = useState<PublicGameState>();
  const [privateState, setPrivateState] = useState<PrivatePlayerState>();
  const [error, setError] = useState<string>();

  const playerId = privateState?.playerId;
  const normalizedCode = useMemo(() => roomCode.toUpperCase().trim(), [roomCode]);

  useEffect(() => {
    socket.on("room:updated", setRoom);
    socket.on("game:state", setGame);
    socket.on("game:private-state", (state) => {
      localStorage.setItem(tokenKey, state.token);
      setPrivateState(state);
    });
    socket.on("error:message", (payload) => setError(payload.message));
    return () => {
      socket.off("room:updated", setRoom);
      socket.off("game:state", setGame);
      socket.off("game:private-state");
    };
  }, [socket]);

  function join() {
    socket.emit(
      "room:join",
      { roomCode: normalizedCode, name, playerToken: localStorage.getItem(tokenKey) ?? undefined },
      (response) => {
        if (!response.ok) {
          setError(response.error);
          return;
        }
        localStorage.setItem(tokenKey, response.playerToken);
        setRoom(response.room);
        setPrivateState({ playerId: response.playerId, hand: [], canAct: false, canCounter: false, token: response.playerToken });
      },
    );
  }

  function cardAction(type: "PLAY_CARD" | "DISCARD_CARD" | "COUNTER_ATTACK", cardId: string, targetPlayerId?: string) {
    if (!playerId || !room) return;
    const action = type === "PLAY_CARD" ? { type, playerId, cardId, targetPlayerId } : { type, playerId, cardId };
    socket.emit("game:action", { roomCode: room.code, action });
  }

  function declineCounter() {
    if (!playerId || !room) return;
    socket.emit("game:action", { roomCode: room.code, action: { type: "DECLINE_COUNTER", playerId } });
  }

  if (!connected && connectionError) return <ConnectionGate message={connectionError} onRetry={() => socket.connect()} />;
  if (!connected) return <LoadingScreen />;

  if (!room || !privateState) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#050914] px-5 text-white">
        <section className="w-full max-w-sm">
          <BrandMark className="mb-5" />
          <h1 className="text-3xl font-black">{uiText.join}</h1>
          <p className="mt-2 font-bold text-[#7cff2f]">{brand.slogan}</p>
          <input
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value)}
            placeholder="Code salon"
            className="mt-5 w-full rounded-md border border-[#2b7cff]/60 bg-[#101a31] px-4 py-3 uppercase text-white outline-none focus:border-[#00d5ff]"
          />
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Pseudo"
            className="mt-3 w-full rounded-md border border-[#2b7cff]/60 bg-[#101a31] px-4 py-3 text-white outline-none focus:border-[#00d5ff]"
          />
          {error ? <p className="mt-3 text-[#ff8c84]">{error}</p> : null}
          <Button className="mt-5 w-full" disabled={!normalizedCode || !name.trim()} onClick={join}>
            Entrer
          </Button>
        </section>
      </main>
    );
  }

  if (room.phase === "lobby") {
    const missingPlayers = Math.max(0, room.variant.minPlayers - room.players.length);
    return (
      <main className="min-h-screen bg-[#050914] px-4 py-6 text-white">
        <section className="mx-auto max-w-md">
          <BrandMark compact className="mb-4" />
          <p className="text-sm text-[#8eb8ff]">Salon {room.code}</p>
          <h1 className="mt-1 text-3xl font-black">{uiText.waitingPlayers}</h1>
          <div className="mt-4 rounded-md border border-[#2b7cff]/60 bg-[#101a31] p-4 shadow-sm">
            <p className="text-lg font-semibold">
              {room.players.length}/{room.variant.minPlayers} joueurs minimum
            </p>
            <p className="mt-2 text-sm text-[#cfe8ff]">
              {missingPlayers > 0
                ? `Encore ${missingPlayers} joueur${missingPlayers > 1 ? "s" : ""} ou IA pour démarrer.`
                : "La TV peut démarrer la partie."}
            </p>
          </div>
          <div className="mt-5 space-y-2">
            {room.players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between rounded-md border border-[#2b7cff]/60 bg-[#101a31] px-3 py-3"
              >
                <span className="font-semibold">
                  {player.name}
                  {player.isBot ? " - IA" : ""}
                </span>
                <span className={player.connected ? "text-[#7cff2f]" : "text-[#ff8c84]"}>
                  {player.connected ? uiText.connected : uiText.offline}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <PlayerHand
      game={game}
      privateState={privateState}
      onDiscard={(cardId) => cardAction("DISCARD_CARD", cardId)}
      onPlay={(cardId, targetPlayerId) => cardAction("PLAY_CARD", cardId, targetPlayerId)}
      onCounter={(cardId) => cardAction("COUNTER_ATTACK", cardId)}
      onDeclineCounter={declineCounter}
    />
  );
}
