"use client";

import { useHiggsSocket } from "@/lib/socket";

export function RealtimeIndicator() {
  const { isConnected, lastEvent } = useHiggsSocket();

  return (
    <div className="flex flex-col gap-2 p-3 bg-slate-900/50 border border-slate-800 rounded-lg">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">System Link</span>
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-emerald-500 animate-pulse-glow shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-red-500"
            }`}
          />
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">
            {isConnected ? "Live" : "Offline"}
          </span>
        </div>
      </div>
      
      {lastEvent && (
        <div className="text-xs text-slate-300 mt-1 pb-1 border-t border-slate-800/50 pt-2 animate-fade-in truncate">
          <span className="text-indigo-400 font-medium">[{lastEvent.type}]</span>{" "}
          {lastEvent.message || "Update received"}
        </div>
      )}
    </div>
  );
}
