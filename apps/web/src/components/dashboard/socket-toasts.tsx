"use client";

import { useEffect, useState } from "react";
import { socketClient } from "@/lib/socket";

interface Toast {
  id: string;
  title: string;
  message: string;
  type: "success" | "info" | "processing";
}

export function SocketToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // Phase 3 mock: In a real app, this listens to NestJS Socket.io events
    const handleEvent = (data: any) => {
      const newToast: Toast = {
        id: Math.random().toString(),
        title: "Knowledge Graph Updated",
        message: `New evidence processed. GNN score recomputed.`,
        type: "success",
      };
      
      setToasts((prev) => [...prev, newToast]);
      
      // Auto-remove after 5s
      setTimeout(() => {
        setToasts((prev) => prev.filter(t => t.id !== newToast.id));
      }, 5000);
    };

    socketClient.on("genome:recomputed", handleEvent);
    
    // For demo purposes during Phase 3 review:
    // simulate a live extraction after 5 seconds
    const timer = setTimeout(() => {
      handleEvent({});
    }, 5000);

    return () => {
      socketClient.off("genome:recomputed", handleEvent);
      clearTimeout(timer);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <div 
          key={toast.id}
          className="bg-slate-900/90 backdrop-blur-md border border-indigo-500/30 p-4 rounded-xl shadow-2xl animate-slide-up max-w-sm flex gap-4 items-start"
        >
          <div className="text-xl mt-0.5">
            {toast.type === "success" ? "🧬" : "⚙️"}
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">{toast.title}</h4>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              {toast.message}
            </p>
          </div>
          <button 
            onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
            className="text-slate-500 hover:text-white transition-colors ml-auto"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
