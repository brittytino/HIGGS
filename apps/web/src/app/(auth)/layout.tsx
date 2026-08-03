"use client";

import React, { useState } from "react";
import { Moon, Sun, ShieldCheck } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <div
      className={`min-h-screen relative flex flex-col justify-between selection:bg-indigo-500/30 selection:text-white transition-colors duration-300 overflow-x-hidden ${
        isDarkMode ? "bg-[#060814] text-slate-100" : "bg-slate-900 text-white"
      }`}
    >
      {/* Dynamic Glow & Mesh Grid Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Purple/Indigo ambient radial glows */}
        <div className="absolute top-1/4 -left-32 w-[550px] h-[550px] bg-purple-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-0 right-10 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[130px]" />

        {/* Network constellation dots & lines SVG overlay */}
        <svg
          className="absolute inset-0 w-full h-full opacity-25"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="meshGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Subtle grid pattern */}
          <pattern
            id="auth-grid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="rgba(139, 92, 246, 0.05)"
              strokeWidth="1"
            />
          </pattern>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />

          {/* Network constellation lines */}
          <g stroke="rgba(147, 51, 234, 0.25)" strokeWidth="1" strokeDasharray="3 3">
            <line x1="20%" y1="20%" x2="35%" y2="15%" />
            <line x1="35%" y1="15%" x2="48%" y2="28%" />
            <line x1="48%" y1="28%" x2="38%" y2="45%" />
            <line x1="38%" y1="45%" x2="20%" y2="20%" />
            <line x1="48%" y1="28%" x2="60%" y2="18%" />
          </g>

          {/* Constellation node dots */}
          <circle cx="20%" cy="20%" r="3.5" fill="#a855f7" className="animate-pulse" />
          <circle cx="35%" cy="15%" r="2.5" fill="#6366f1" />
          <circle cx="48%" cy="28%" r="4" fill="#a855f7" />
          <circle cx="38%" cy="45%" r="3" fill="#818cf8" />
          <circle cx="60%" cy="18%" r="3.5" fill="#c084fc" />
        </svg>

        {/* Bottom wave particle curve */}
        <div className="absolute bottom-0 left-0 right-0 h-44 opacity-40 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-purple-600/30 via-indigo-900/10 to-transparent pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path
              fill="none"
              stroke="rgba(168, 85, 247, 0.3)"
              strokeWidth="1.5"
              d="M0,128L48,117.3C96,107,192,85,288,90.7C384,96,480,128,576,133.3C672,139,768,117,864,101.3C960,85,1056,75,1152,80C1248,85,1344,107,1392,117.3L1440,128"
            />
            <path
              fill="none"
              stroke="rgba(99, 102, 241, 0.2)"
              strokeWidth="1"
              strokeDasharray="4 4"
              d="M0,96L48,106.7C96,117,192,139,288,138.7C384,139,480,117,576,106.7C672,96,768,96,864,106.7C960,117,1056,139,1152,138.7C1248,139,1344,117,1392,106.7L1440,96"
            />
          </svg>
        </div>
      </div>

      {/* Top Bar Navigation Controls (Theme Switcher) */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-end">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-full border border-slate-700/60 bg-[#0c0f24]/80 text-slate-300 hover:text-white hover:border-slate-500 transition-colors shadow-sm flex items-center gap-1.5 text-xs font-medium"
          title="Toggle light/dark theme"
        >
          <Moon className={`w-4 h-4 ${isDarkMode ? "text-purple-400" : "text-slate-400"}`} />
          <span className="text-slate-500">|</span>
          <Sun className={`w-4 h-4 ${!isDarkMode ? "text-amber-400" : "text-slate-400"}`} />
        </button>
      </header>

      {/* Main Auth Content Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-4 md:py-8">
        {children}
      </main>

      {/* Footer Bar */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2 border-t border-slate-800/40">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-slate-400" />
          <span>Secure. Private. AI-Powered.</span>
        </div>
        <div>
          <span>© 2026 Higgs.Ai. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
