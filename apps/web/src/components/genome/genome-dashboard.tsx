"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Info,
  RotateCw,
  Download,
  Github,
  FileText,
  Award,
  Code,
  Briefcase,
  Code2,
  Zap,
  MessageSquare,
  BookOpen,
  Boxes,
  Network,
  TrendingUp,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import { RadarOverview } from "@/components/dashboard/radar-overview";

export function GenomeDashboard({ genome }: { genome?: any }) {
  const [viewMode, setViewMode] = useState<"radar" | "matrix">("radar");
  const [isRecomputing, setIsRecomputing] = useState(false);

  const handleRecompute = () => {
    setIsRecomputing(true);
    setTimeout(() => setIsRecomputing(false), 1500);
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Page Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              Capability Genome
            </h1>
            <Info className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-200 transition-colors" />
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Your dynamic AI-computed capability model across 7 dimensions.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          {/* Last Updated Badge */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300">
            <span>Last Updated: Today, 08:30 AM</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {/* Recompute Genome Button */}
          <button
            onClick={handleRecompute}
            disabled={isRecomputing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(99,102,241,0.35)] transition-all disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRecomputing ? "animate-spin" : ""}`} />
            <span>{isRecomputing ? "Computing..." : "Recompute Genome"}</span>
          </button>

          {/* Export Button */}
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* ── Top Summary Banner (3 Sections Across) ─────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Section 1: GENOME SCORE™ */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
            GENOME SCORE™
          </div>

          <div className="flex items-baseline gap-3 my-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">842</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              Industry Ready
            </span>
          </div>

          <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
            Top 12% of talent <span className="text-sm">↑</span>
          </div>
        </div>

        {/* Section 2: GENOME CONFIDENCE */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              <span>GENOME CONFIDENCE</span>
              <Info className="w-3 h-3 text-slate-500" />
            </div>
          </div>

          <div className="flex items-center gap-4 my-2">
            {/* Donut Meter */}
            <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-blue-500"
                  strokeDasharray="96, 100"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-white">96%</span>
            </div>

            <div>
              <div className="text-sm font-bold text-emerald-400">Very High</div>
              <div className="text-xs text-slate-400">Based on 28 evidence sources</div>
            </div>
          </div>

          {/* Evidence Sources Icons Row */}
          <div className="flex items-center gap-2 pt-1">
            <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-slate-300">
              <Github className="w-3 h-3" />
            </div>
            <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-amber-400">
              <FileText className="w-3 h-3" />
            </div>
            <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-orange-400">
              <Award className="w-3 h-3" />
            </div>
            <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-violet-400">
              <Code className="w-3 h-3" />
            </div>
            <div className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-cyan-400">
              <Briefcase className="w-3 h-3" />
            </div>
            <span className="text-[11px] font-semibold text-slate-400 ml-1">+3 more</span>
          </div>
        </div>

        {/* Section 3: MODEL VERSION */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between hover:border-indigo-500/30 transition-all relative overflow-hidden">
          <div className="space-y-1 z-10">
            <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              MODEL VERSION
            </div>
            <div className="text-3xl font-extrabold text-violet-400 tracking-tight">v4.2.1</div>
            <div className="text-xs text-slate-400 max-w-[160px]">
              Trained on proprietary industry graph
            </div>
          </div>

          {/* Network Constellation Graphic */}
          <div className="w-24 h-24 relative flex-shrink-0 opacity-80 pointer-events-none">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <line x1="20" y1="30" x2="50" y2="20" stroke="#8b5cf6" strokeWidth="1" opacity="0.6" />
              <line x1="50" y1="20" x2="80" y2="40" stroke="#8b5cf6" strokeWidth="1" opacity="0.6" />
              <line x1="80" y1="40" x2="70" y2="80" stroke="#8b5cf6" strokeWidth="1" opacity="0.6" />
              <line x1="70" y1="80" x2="30" y2="70" stroke="#8b5cf6" strokeWidth="1" opacity="0.6" />
              <line x1="30" y1="70" x2="20" y2="30" stroke="#8b5cf6" strokeWidth="1" opacity="0.6" />
              <line x1="50" y1="20" x2="50" y2="50" stroke="#6366f1" strokeWidth="1" opacity="0.8" />
              <line x1="30" y1="70" x2="50" y2="50" stroke="#6366f1" strokeWidth="1" opacity="0.8" />
              <line x1="80" y1="40" x2="50" y2="50" stroke="#6366f1" strokeWidth="1" opacity="0.8" />

              <circle cx="20" cy="30" r="3" fill="#a855f7" />
              <circle cx="50" cy="20" r="4" fill="#6366f1" />
              <circle cx="80" cy="40" r="3" fill="#a855f7" />
              <circle cx="70" cy="80" r="3.5" fill="#c084fc" />
              <circle cx="30" cy="70" r="3" fill="#8b5cf6" />
              <circle cx="50" cy="50" r="5" fill="#d946ef" className="animate-pulse" />
            </svg>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Capability Genome Overview + Evolution + History) - 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          {/* Capability Genome Overview Card */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-200">
                Capability Genome Overview
              </h3>

              {/* View Toggle Buttons */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                <button
                  onClick={() => setViewMode("radar")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    viewMode === "radar"
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Radar
                </button>
                <button
                  onClick={() => setViewMode("matrix")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    viewMode === "matrix"
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Matrix
                </button>
              </div>
            </div>

            {/* 7-Axis Neon SVG Radar Chart */}
            <div className="py-2">
              <RadarOverview />
            </div>

            {/* Download Icon on Bottom Right */}
            <button className="absolute bottom-5 right-5 p-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-400 hover:text-white transition-all">
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Split Row (Genome Evolution & Version History) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Genome Evolution Card */}
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-3">
                  <span>GENOME EVOLUTION</span>
                  <Info className="w-3 h-3 text-slate-500" />
                </div>

                {/* Evolution Sparkline Graph */}
                <div className="relative h-28 w-full mt-2">
                  <svg viewBox="0 0 240 80" className="w-full h-full overflow-visible">
                    <path
                      d="M 20 60 L 80 45 L 145 30 L 210 10"
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2.5"
                    />
                    <circle cx="20" cy="60" r="4" fill="#8b5cf6" />
                    <text x="20" y="75" textAnchor="middle" fill="#64748b" fontSize="9">v1</text>
                    <text x="20" y="75" textAnchor="middle" fill="#64748b" fontSize="9" dy="10">Feb 12</text>
                    <text x="20" y="52" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">680</text>

                    <circle cx="80" cy="45" r="4" fill="#8b5cf6" />
                    <text x="80" y="75" textAnchor="middle" fill="#64748b" fontSize="9">v2</text>
                    <text x="80" y="75" textAnchor="middle" fill="#64748b" fontSize="9" dy="10">Mar 01</text>
                    <text x="80" y="37" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">720</text>

                    <circle cx="145" cy="30" r="4" fill="#8b5cf6" />
                    <text x="145" y="75" textAnchor="middle" fill="#64748b" fontSize="9">v3</text>
                    <text x="145" y="75" textAnchor="middle" fill="#64748b" fontSize="9" dy="10">Mar 21</text>
                    <text x="145" y="22" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">768</text>

                    {/* Active point v4 */}
                    <circle cx="210" cy="10" r="6" fill="#c084fc" className="animate-pulse" />
                    <text x="210" y="75" textAnchor="middle" fill="#64748b" fontSize="9">v4</text>
                    <text x="210" y="75" textAnchor="middle" fill="#64748b" fontSize="9" dy="10">May 18</text>

                    <rect x="195" y="-12" width="30" height="16" rx="4" fill="#8b5cf6" />
                    <text x="210" y="-1" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">842</text>
                  </svg>
                </div>
              </div>
            </div>

            {/* Version History Table Card */}
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345]">
              <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-3">
                VERSION HISTORY
              </div>

              <div className="space-y-2.5 text-xs">
                {/* Current Version */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e142a] border border-indigo-500/30">
                  <span className="font-bold text-violet-300 font-mono">v4.2.1</span>
                  <span className="text-slate-400">May 18, 2026</span>
                  <span className="px-2 py-0.5 rounded-md bg-violet-600/30 text-violet-300 text-[10px] font-bold border border-violet-500/30">
                    Current
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 text-slate-400">
                  <span className="font-medium font-mono text-slate-300">v3.8.0</span>
                  <span>Mar 21, 2026</span>
                  <span className="w-12" />
                </div>

                <div className="flex items-center justify-between p-2 text-slate-400">
                  <span className="font-medium font-mono text-slate-300">v2.5.3</span>
                  <span>Mar 01, 2026</span>
                  <span className="w-12" />
                </div>

                <div className="flex items-center justify-between p-2 text-slate-400">
                  <span className="font-medium font-mono text-slate-300">v1.0.0</span>
                  <span>Feb 12, 2026</span>
                  <span className="w-12" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Competency Vectors + AI Insight + Model Info) - 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Competency Vectors Card */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                <span>COMPETENCY VECTORS</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                Details
              </button>
            </div>

            <div className="space-y-4">
              {/* Vector 1: Technical Depth */}
              <Link
                href="/genome/technical-depth"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Technical Depth</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">85/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 5</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 92%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[85%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 2: Execution Capability */}
              <Link
                href="/genome/execution-capability"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Execution Capability</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">88/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 6</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 89%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[88%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 3: Communication */}
              <Link
                href="/genome/communication"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Communication</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">75/100</span>
                      <span className="text-[11px] font-bold text-rose-400">↓ 2</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 80%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 w-[75%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 4: Learning Adaptability */}
              <Link
                href="/genome/learning-adaptability"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Learning Adaptability</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">95/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 8</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 94%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 w-[95%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 5: Problem Solving */}
              <Link
                href="/genome/problem-solving"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 hover:border-indigo-400/50 transition-all shadow-[0_0_12px_rgba(99,102,241,0.15)]"
              >
                <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                  <Boxes className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white group-hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                      Problem Solving
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-indigo-500/20 text-indigo-300 uppercase">View</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">92/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 7</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 95%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[92%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 6: Systems Thinking */}
              <Link
                href="/genome/systems-thinking"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                  <Network className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Systems Thinking</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">78/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 3</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 86%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 w-[78%]" />
                  </div>
                </div>
              </Link>

              {/* Vector 7: Business Thinking */}
              <Link
                href="/genome/business-thinking"
                className="flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl hover:bg-indigo-500/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">Business Thinking</span>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white">72/100</span>
                      <span className="text-[11px] font-bold text-emerald-400">↑ 2</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Confidence 79%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 w-[72%]" />
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* AI Insight Summary Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI INSIGHT SUMMARY</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              You demonstrate strong technical depth and execution capability. Your learning agility is excellent and consistently above industry benchmarks.
            </p>

            {/* Recommendation Quote Box */}
            <div className="p-3 rounded-xl bg-[#0e142a] border border-indigo-500/20 text-xs text-slate-300 leading-relaxed">
              Focus on improving communication and business thinking to become a more well-rounded professional.
            </div>

            <Link
              href="/recommendations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors pt-1"
            >
              <span>View detailed insights</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Model Information Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between relative overflow-hidden">
            <div className="space-y-2 text-xs z-10 w-full">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-2">
                <span>MODEL INFORMATION</span>
                <Info className="w-3 h-3 text-slate-500" />
              </div>

              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 max-w-[260px]">
                <span className="text-slate-400">Graph Nodes</span>
                <span className="font-bold text-slate-200 text-right">12,842</span>

                <span className="text-slate-400">Relationships</span>
                <span className="font-bold text-slate-200 text-right">45,671</span>

                <span className="text-slate-400">Evidence Sources</span>
                <span className="font-bold text-slate-200 text-right">28</span>

                <span className="text-slate-400">Inference Depth</span>
                <span className="font-bold text-slate-200 text-right">6 hops</span>

                <span className="text-slate-400">Computation Time</span>
                <span className="font-bold text-slate-200 text-right">2.34s</span>
              </div>
            </div>

            {/* Glowing 3D Neural Brain Graphic */}
            <div className="w-28 h-28 relative flex-shrink-0 opacity-85 pointer-events-none">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <radialGradient id="brain-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="45" fill="url(#brain-glow)" />

                {/* Outer Brain Contour Nodes & Filaments */}
                <path
                  d="M 30 50 Q 25 35 40 25 Q 60 20 70 35 Q 80 50 70 65 Q 55 80 35 70 Q 25 60 30 50 Z"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />

                {/* Neural Connections */}
                <line x1="35" y1="35" x2="50" y2="30" stroke="#8b5cf6" strokeWidth="1" />
                <line x1="50" y1="30" x2="65" y2="38" stroke="#8b5cf6" strokeWidth="1" />
                <line x1="65" y1="38" x2="60" y2="55" stroke="#8b5cf6" strokeWidth="1" />
                <line x1="60" y1="55" x2="42" y2="60" stroke="#8b5cf6" strokeWidth="1" />
                <line x1="42" y1="60" x2="35" y2="45" stroke="#8b5cf6" strokeWidth="1" />
                <line x1="50" y1="30" x2="50" y2="45" stroke="#d946ef" strokeWidth="1" />
                <line x1="35" y1="45" x2="50" y2="45" stroke="#d946ef" strokeWidth="1" />
                <line x1="65" y1="38" x2="50" y2="45" stroke="#d946ef" strokeWidth="1" />
                <line x1="60" y1="55" x2="50" y2="45" stroke="#d946ef" strokeWidth="1" />

                {/* Nodes */}
                <circle cx="35" cy="35" r="2.5" fill="#a855f7" />
                <circle cx="50" cy="30" r="3" fill="#6366f1" />
                <circle cx="65" cy="38" r="2.5" fill="#a855f7" />
                <circle cx="60" cy="55" r="3" fill="#c084fc" />
                <circle cx="42" cy="60" r="2.5" fill="#8b5cf6" />
                <circle cx="35" cy="45" r="2.5" fill="#a855f7" />
                <circle cx="50" cy="45" r="4" fill="#d946ef" className="animate-pulse" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
