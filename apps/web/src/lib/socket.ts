import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { getSession } from "next-auth/react";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001/ws";

let socket: Socket | null = null;

export const socketClient = {
  on: (event: string, callback: (...args: any[]) => void) => {
    socket?.on(event, callback);
  },
  off: (event: string, callback: (...args: any[]) => void) => {
    socket?.off(event, callback);
  },
  emit: (event: string, data: any) => {
    socket?.emit(event, data);
  },
};

export function useHiggsSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<any>(null);

  useEffect(() => {
    async function initSocket() {
      const session = await getSession();
      const userId = (session?.user as { id?: string })?.id;
      if (!userId) return;

      if (!socket) {
        socket = io(WS_URL, {
          auth: { userId },
          withCredentials: true,
        });

        socket.on("connect", () => {
          setIsConnected(true);
          socket?.emit("higgs:join", { userId });
        });

        socket.on("disconnect", () => {
          setIsConnected(false);
        });
      }

      socket.on("higgs:event", (data: any) => {
        setLastEvent(data);
      });
    }

    initSocket();

    return () => {
      socket?.off("higgs:event");
    };
  }, []);

  return { isConnected, lastEvent };
}
