import type { Server } from "socket.io";
import type { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from "@road-party/shared";
import type { RoomStore, RoomMutationResult } from "../rooms/room-store.js";

export type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

export function broadcastRoom(io: TypedServer, store: RoomStore, roomCode: string) {
  io.to(roomCode).emit("room:updated", store.room(roomCode));
  if (store.room(roomCode).phase !== "lobby") {
    io.to(roomCode).emit("game:state", store.publicGame(roomCode));
    for (const player of store.players(roomCode)) {
      const privateState = store.privatePlayer(roomCode, player.id);
      if (privateState) io.to(player.token).emit("game:private-state", privateState);
    }
  }
}

export function broadcastMutation(io: TypedServer, store: RoomStore, roomCode: string, result: RoomMutationResult) {
  broadcastRoom(io, store, roomCode);
  for (const event of result.events) {
    io.to(roomCode).emit("game:event", event);
  }
}

