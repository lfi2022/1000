import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "@road-party/shared";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function createSocket(): AppSocket {
  const url = import.meta.env.VITE_SERVER_URL ?? "http://localhost:4000";
  return io(url, {
    autoConnect: true,
    transports: ["websocket", "polling"],
  });
}

