import { useEffect, useMemo, useState } from "react";
import { createSocket, type AppSocket } from "./client";

export function useSocket(): { socket: AppSocket; connected: boolean; connectionError: string | undefined } {
  const socket = useMemo(() => createSocket(), []);
  const [connected, setConnected] = useState(socket.connected);
  const [connectionError, setConnectionError] = useState<string>();

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      setConnectionError(undefined);
    };
    const onDisconnect = () => setConnected(false);
    const onConnectError = (error: Error) => {
      setConnected(false);
      setConnectionError(error.message);
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.disconnect();
    };
  }, [socket]);

  return { socket, connected, connectionError };
}
