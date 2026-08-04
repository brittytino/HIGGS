"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Download,
  Info,
  Star,
  Search,
  Grid,
  Box,
  Code2,
  CheckCircle2,
  Brain,
  Sparkles,
  ArrowRight,
  Github,
  Award,
  FileText,
  Terminal,
  Target,
  Layers,
  Settings2,
} from "lucide-react";
import { type Competency, confidenceLabel } from "@/lib/api";

interface CompetencyDetailProps {
  competencyName?: string;
  /** Live competency data from the genome. Null when the genome has no data yet. */
  competency?: Competency | null;
  /** Claude-generated narration for this competency (Layer 3). */
  narration?: string;
}

export function CompetencyDetail({
  competencyName = "Problem Solving",
  competency,
  narration,
}: CompetencyDetailProps) {
  const [timeRange, setTimeRange] = useState<"3M" | "6M" | "1Y" | "ALL">("3M");

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Link
            href="/genome"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Capability Genome</span>
          </Link>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              {competencyName}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              Strong
            </span>
          </div>

          <p className="text-sm text-slate-400 mt-1">
            Your ability to analyze complex problems, identify patterns, and deliver effective solutions.
          </p>
        </div>

        {/* Right Toolbar */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          {/* Job Role Comparator Dropdown */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300">
            <span className="text-slate-500">Compare with</span>
            <span className="text-slate-100 font-bold">Lead Frontend Engineer</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* Download Report Button */}
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* ── Top Row Grid (3 Cards Across) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: COMPETENCY SCORE (4 cols) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <span>{competencyName.toUpperCase()} SCORE</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div className="flex items-center justify-between my-2">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl lg:text-5xl font-extrabold text-indigo-400 tracking-tight">
                    {competency ? Math.round(competency.gnnScore) : "—"}
                  </span>
                  <span className="text-sm font-semibold text-slate-500">/100</span>
                </div>
                <div className="text-sm font-bold text-emerald-400 mt-1">
                  {competency
                    ? competency.gnnScore >= 90
                      ? "Expert"
                      : competency.gnnScore >= 75
                        ? "Advanced"
                        : competency.gnnScore >= 55
                          ? "Intermediate"
                          : "Developing"
                    : "No data yet"}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {competency
                    ? `Based on ${competency.evidenceCount ?? "your"} evidence source${competency.evidenceCount !== 1 ? "s" : ""}`
                    : "Upload evidence to generate a score"}
                </div>
              </div>

              {/* Glowing Shield / Star Emblem */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-900/60 to-violet-900/60 border border-violet-500/40 flex items-center justify-center relative shadow-[0_0_20px_rgba(139,92,246,0.3)] flex-shrink-0">
                <Star className="w-8 h-8 text-indigo-300 fill-indigo-400/30" />
              </div>
            </div>
          </div>

          {/* Confidence Level Box */}
          <div className="pt-4 border-t border-[#1b2345] mt-4 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              CONFIDENCE LEVEL
            </div>
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-2xl font-extrabold text-white">
                {competency ? `${Math.round((competency.confidenceInterval ?? 0) * 100)}%` : "—"}
              </span>
              <span className="font-bold text-emerald-400">
                {competency ? confidenceLabel(competency.confidenceInterval ?? 0) : ""}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-700"
                style={{ width: `${competency ? Math.round((competency.confidenceInterval ?? 0) * 100) : 0}%` }}
              />
            </div>
            <div className="text-xs text-slate-400 pt-1">
              {competency
                ? `Based on ${competency.skillCount ?? 0} skill${competency.skillCount !== 1 ? "s" : ""} mapped`
                : "Upload evidence to compute confidence"}
            </div>
          </div>
        </div>

        {/* Card 2: SCORE TREND (4 cols) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <span>SCORE TREND</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>

              {/* Time Range Selector */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0e142a] border border-[#1e2648]">
                {(["3M", "6M", "1Y", "ALL"] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded transition-all ${
                      timeRange === range
                        ? "bg-violet-600 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            {/* Score Trend Line Graph SVG */}
            <div className="relative h-36 w-full my-2">
              <svg viewBox="0 0 280 110" className="w-full h-full overflow-visible">
                {/* Horizontal Grid lines */}
                <line x1="0" y1="20" x2="280" y2="20" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <text x="-5" y="23" fill="#64748b" fontSize="8" textAnchor="end">100</text>

                <line x1="0" y1="50" x2="280" y2="50" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <text x="-5" y="53" fill="#64748b" fontSize="8" textAnchor="end">75</text>

                <line x1="0" y1="80" x2="280" y2="80" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <text x="-5" y="83" fill="#64748b" fontSize="8" textAnchor="end">50</text>

                <line x1="0" y1="105" x2="280" y2="105" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <text x="-5" y="108" fill="#64748b" fontSize="8" textAnchor="end">0</text>

                {/* Trend Path */}
                <path
                  d="M 15 85 L 55 92 L 95 78 L 135 60 L 175 60 L 215 48 L 255 25"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2.5"
                />

                {/* Data Points */}
                <circle cx="15" cy="85" r="3.5" fill="#8b5cf6" />
                <circle cx="55" cy="92" r="3.5" fill="#8b5cf6" />
                <circle cx="95" cy="78" r="3.5" fill="#8b5cf6" />
                <circle cx="135" cy="60" r="3.5" fill="#8b5cf6" />
                <circle cx="175" cy="60" r="3.5" fill="#8b5cf6" />
                <circle cx="215" cy="48" r="3.5" fill="#8b5cf6" />

                {/* Latest Score Point 92 */}
                <circle cx="255" cy="25" r="6" fill="#c084fc" className="animate-pulse" />
                <rect x="240" y="3" width="30" height="15" rx="4" fill="#8b5cf6" />
                <text x="255" y="14" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">92</text>

                {/* X Axis Dates */}
                <text x="15" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Feb 20</text>
                <text x="75" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Mar 06</text>
                <text x="135" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Mar 20</text>
                <text x="195" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Apr 03</text>
                <text x="255" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Today</text>
              </svg>
            </div>
          </div>

          <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1 pt-3">
            <span>↑ 12 points improvement in last 30 days</span>
          </div>
        </div>

        {/* Card 3: SUB-COMPETENCY BREAKDOWN (4 cols) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <span>SUB-COMPETENCY BREAKDOWN</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-3">
              {/* Item 1 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-200">Analytical Thinking</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">94/100</span>
                    <span className="text-[11px] font-bold text-emerald-400">↑ 6</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[94%]" />
                </div>
              </div>

              {/* Item 2 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Grid className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-200">Logical Reasoning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">91/100</span>
                    <span className="text-[11px] font-bold text-emerald-400">↑ 8</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[91%]" />
                </div>
              </div>

              {/* Item 3 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Box className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-200">Problem Decomposition</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">90/100</span>
                    <span className="text-[11px] font-bold text-emerald-400">↑ 5</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[90%]" />
                </div>
              </div>

              {/* Item 4 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-200">Algorithmic Thinking</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">89/100</span>
                    <span className="text-[11px] font-bold text-emerald-400">↑ 10</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[89%]" />
                </div>
              </div>

              {/* Item 5 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-200">Solution Validation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">87/100</span>
                    <span className="text-[11px] font-bold text-emerald-400">↑ 4</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[87%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <span>View all sub-competencies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Middle Row Grid (2 Cards Across) ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: AI INSIGHT (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                AI INSIGHT
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30 uppercase">
                Claude
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-violet-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Brain className="w-5 h-5" />
              </div>
              <div className="space-y-3">
                {narration ? (
                  <p className="text-xs text-slate-300 leading-relaxed">{narration}</p>
                ) : (
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    {competency
                      ? `AI narration for ${competencyName} is being generated. Check back shortly.`
                      : "Upload evidence to unlock AI-powered insights for this competency."}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: RECOMMENDATIONS TO IMPROVE (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>RECOMMENDATIONS TO IMPROVE</span>
            </div>

            <div className="space-y-3">
              {/* Rec 1 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between hover:border-violet-500/40 transition-all group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Solve advanced graph problems
                    </div>
                    <div className="text-[10px] text-slate-400">Focus on BFS, DFS, Dijkstra, Topological Sort</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-bold">
                    +6 pts
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </div>
              </div>

              {/* Rec 2 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between hover:border-blue-500/40 transition-all group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Practice system design case studies
                    </div>
                    <div className="text-[10px] text-slate-400">Improve high-level problem modeling</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-bold">
                    +7 pts
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </div>
              </div>

              {/* Rec 3 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between hover:border-amber-500/40 transition-all group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <Settings2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Work on optimization challenges
                    </div>
                    <div className="text-[10px] text-slate-400">Improve time &amp; space complexity skills</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                    +5 pts
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <Link
              href="/recommendations"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <span>View all recommendations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Bottom Row Grid (2 Cards Across) ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: EVIDENCE THAT CONTRIBUTES (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>EVIDENCE THAT CONTRIBUTES</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <span className="text-xs text-slate-400 font-medium">Total 14 Sources</span>
            </div>

            {/* Evidence Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1b2345] text-[11px] font-semibold text-slate-400">
                    <th className="pb-3 font-normal">Evidence</th>
                    <th className="pb-3 font-normal">Type</th>
                    <th className="pb-3 font-normal">Relevance</th>
                    <th className="pb-3 font-normal">Impact</th>
                    <th className="pb-3 font-normal text-right">Added On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b2345]/60 text-slate-200">
                  {/* Row 1 */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                          <Github className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">Algorithm Visualizer Project</div>
                          <div className="text-[10px] text-slate-400">GitHub Repository</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-violet-600/20 text-violet-300 text-[10px] font-bold border border-violet-500/30">
                        Project
                      </span>
                    </td>
                    <td className="py-3 text-slate-300 font-medium">High</td>
                    <td className="py-3 font-bold text-emerald-400">+18 pts</td>
                    <td className="py-3 text-right text-slate-400">Apr 20, 2026</td>
                  </tr>

                  {/* Row 2 */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                          <Code2 className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">LeetCode Solutions</div>
                          <div className="text-[10px] text-slate-400">312 problems solved</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-300 text-[10px] font-bold border border-blue-500/30">
                        Coding Activity
                      </span>
                    </td>
                    <td className="py-3 text-slate-300 font-medium">High</td>
                    <td className="py-3 font-bold text-emerald-400">+16 pts</td>
                    <td className="py-3 text-right text-slate-400">Apr 18, 2026</td>
                  </tr>

                  {/* Row 3 */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                          <Award className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">Data Structures &amp; Algorithms</div>
                          <div className="text-[10px] text-slate-400">Coursera Certificate</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-amber-600/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        Certificate
                      </span>
                    </td>
                    <td className="py-3 text-slate-300 font-medium">Medium</td>
                    <td className="py-3 font-bold text-emerald-400">+8 pts</td>
                    <td className="py-3 text-right text-slate-400">Mar 28, 2026</td>
                  </tr>

                  {/* Row 4 */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">E-commerce Backend System</div>
                          <div className="text-[10px] text-slate-400">System Design Document</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-600/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/30">
                        Project Doc
                      </span>
                    </td>
                    <td className="py-3 text-slate-300 font-medium">High</td>
                    <td className="py-3 font-bold text-emerald-400">+14 pts</td>
                    <td className="py-3 text-right text-slate-400">Mar 15, 2026</td>
                  </tr>

                  {/* Row 5 */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0">
                          <Terminal className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">Technical Interview Simulation</div>
                          <div className="text-[10px] text-slate-400">Higgs Simulation</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-600/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                        Simulation
                      </span>
                    </td>
                    <td className="py-3 text-slate-300 font-medium">High</td>
                    <td className="py-3 font-bold text-emerald-400">+12 pts</td>
                    <td className="py-3 text-right text-slate-400">Feb 22, 2026</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <Link
              href="/evidence"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <span>View all evidence sources</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: HOW THIS SCORE IS CALCULATED (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-4">
              <span>HOW THIS SCORE IS CALCULATED</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>

            {/* Pentagon SVG Chart & Legend */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-2">
              {/* Pentagon SVG */}
              <div className="w-40 h-40 relative flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="w-full h-full overflow-visible">
                  <polygon points="70,10 127,50 105,115 35,115 13,50" fill="none" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />
                  <polygon points="70,30 108,58 93,100 47,100 32,58" fill="none" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />
                  <polygon points="70,20 120,55 98,108 42,108 20,55" fill="rgba(139,92,246,0.2)" stroke="#8b5cf6" strokeWidth="2" />

                  {/* Vertices */}
                  <circle cx="70" cy="20" r="3" fill="#8b5cf6" />
                  <circle cx="120" cy="55" r="3" fill="#3b82f6" />
                  <circle cx="98" cy="108" r="3" fill="#06b6d4" />
                  <circle cx="42" cy="108" r="3" fill="#f59e0b" />
                  <circle cx="20" cy="55" r="3" fill="#ec4899" />
                </svg>

                {/* Center Brain Icon */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <Brain className="w-6 h-6 text-indigo-400" />
                </div>
              </div>

              {/* Legend List */}
              <div className="space-y-2 text-xs w-full">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6]" />
                    <span className="text-slate-300">Evidence Strength</span>
                  </div>
                  <span className="font-bold text-white">45%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                    <span className="text-slate-300">Recency &amp; Consistency</span>
                  </div>
                  <span className="font-bold text-white">20%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#06b6d4]" />
                    <span className="text-slate-300">Depth of Demonstration</span>
                  </div>
                  <span className="font-bold text-white">20%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                    <span className="text-slate-300">Cross-Evidence Validation</span>
                  </div>
                  <span className="font-bold text-white">10%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ec4899]" />
                    <span className="text-slate-300">Industry Alignment</span>
                  </div>
                  <span className="font-bold text-white">5%</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed pt-2">
              The score is computed using our proprietary Capability Inference Model (CIM) powered by Graph Neural Networks.
            </p>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <span>Learn more about our model</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
