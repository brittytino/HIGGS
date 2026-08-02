import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { getSession } from "next-auth/react";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001/ws";

let socket: Socket | null = null;

export function useHelixSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<any>(null);

  useEffect(() => {
    async function initSocket() {
      const session = await getSession();
      if (!session?.user) return;

      if (!socket) {
        socket = io(WS_URL, {
          auth: { userId: session.user.id },
          withCredentials: true,
        });

        socket.on("connect", () => {
          setIsConnected(true);
          socket?.emit("helix:join", { userId: session.user.id });
        });

        socket.on("disconnect", () => {
          setIsConnected(false);
        });
      }

      socket.on("helix:event", (data: any) => {
        setLastEvent(data);
      });
    }

    initSocket();

    return () => {
      // Don't disconnect globally as multiple hooks might use it,
      // just remove the listener for this component
      socket?.off("helix:event");
    };
  }, []);

  return { isConnected, lastEvent };
}
