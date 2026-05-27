import { useEffect, useMemo, useState } from "react";
import { createSocket, type AppSocket } from "./client";

export function useSocket(): { socket: AppSocket; connected: boolean } {
  const socket = useMemo(() => createSocket(), []);
  const [connected, setConnected] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, [socket]);

  return { socket, connected };
}

