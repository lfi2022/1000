import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "@road-party/shared";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function resolveServerUrl(): string {
  const configured = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (configured && configured.trim().length > 0) return configured;
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:4000`;
}

export function createSocket(): AppSocket {
  const url = resolveServerUrl();
  return io(url, {
    autoConnect: true,
    transports: ["websocket", "polling"],
    reconnectionAttempts: 8,
    timeout: 5000,
  });
}
