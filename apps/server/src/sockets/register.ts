import type { Socket } from "socket.io";
import type { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from "@road-party/shared";
import type { RoomStore } from "../rooms/room-store.js";
import type { TypedServer } from "./broadcast.js";
import { broadcastMutation, broadcastRoom } from "./broadcast.js";

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function registerSockets(io: TypedServer, store: RoomStore) {
  io.on("connection", (socket: TypedSocket) => {
    socket.on("room:create", (payload, callback) => {
      try {
        const room = store.createRoom(payload.variantMode ?? "classic");
        socket.data.roomCode = room.code;
        socket.data.isHost = true;
        socket.join(room.code);
        callback({ ok: true, roomCode: room.code, room });
        broadcastRoom(io, store, room.code);
      } catch (error) {
        callback({ ok: false, error: errorMessage(error) });
      }
    });

    socket.on("room:join", (payload, callback) => {
      try {
        const roomCode = payload.roomCode.toUpperCase();
        const result = store.joinRoom(roomCode, payload.name, payload.playerToken);
        socket.data.roomCode = roomCode;
        socket.data.playerId = result.playerId;
        socket.join(roomCode);
        socket.join(result.playerToken);
        callback({ ok: true, room: result.room, playerId: result.playerId, playerToken: result.playerToken });
        broadcastRoom(io, store, roomCode);
      } catch (error) {
        callback({ ok: false, error: errorMessage(error) });
      }
    });

    socket.on("player:ready", (payload) => {
      try {
        store.setPlayerReady(payload.roomCode, payload.playerId, payload.ready);
        broadcastRoom(io, store, payload.roomCode);
      } catch (error) {
        socket.emit("error:message", { message: errorMessage(error) });
      }
    });

    socket.on("room:add-bot", (payload) => {
      try {
        const count = Math.max(1, Math.min(payload.count ?? 1, 8));
        for (let index = 0; index < count; index += 1) {
          store.addBot(payload.roomCode);
        }
        broadcastRoom(io, store, payload.roomCode);
      } catch (error) {
        socket.emit("error:message", { message: errorMessage(error) });
      }
    });

    socket.on("game:start", (payload) => {
      try {
        const result = store.start(payload.roomCode);
        broadcastMutation(io, store, payload.roomCode, result);
      } catch (error) {
        socket.emit("error:message", { message: errorMessage(error) });
      }
    });

    socket.on("game:restart", (payload) => {
      try {
        const result = store.restart(payload.roomCode);
        broadcastMutation(io, store, payload.roomCode, result);
      } catch (error) {
        socket.emit("error:message", { message: errorMessage(error) });
      }
    });

    socket.on("game:action", (payload) => {
      try {
        const result = store.apply(payload.roomCode, payload.action);
        broadcastMutation(io, store, payload.roomCode, result);
      } catch (error) {
        socket.emit("error:message", { message: errorMessage(error) });
      }
    });

    socket.on("player:reaction", (payload) => {
      io.to(payload.roomCode).emit("game:event", {
        type: "action-rejected",
        playerId: payload.playerId,
        reason: `Réaction: ${payload.reaction}`,
        at: Date.now(),
      });
    });

    socket.on("disconnect", () => {
      if (!socket.data.roomCode || !socket.data.playerId) return;
      try {
        store.disconnect(socket.data.roomCode, socket.data.playerId);
        broadcastRoom(io, store, socket.data.roomCode);
      } catch {
        // Room may already be gone in future persistence implementations.
      }
    });
  });
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Erreur serveur inconnue.";
}
