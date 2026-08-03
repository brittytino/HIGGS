"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { AICoachModal } from "./ai-coach-modal";

export function CoachPromoWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-950/60 via-[#0e142a] to-violet-950/40 border border-indigo-500/20 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            Higgs AI Coach
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30 uppercase tracking-wider">
            BETA
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">
          Your personal AI mentor for career and skill guidance.
        </p>
        <button
          onClick={() => setIsOpen(true)}
          className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_12px_rgba(99,102,241,0.4)]"
        >
          <span>Chat with AI Coach</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <AICoachModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
