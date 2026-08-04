"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  Info,
  CheckCircle2,
  Trophy,
  Users,
  GitBranch,
  Calendar,
  Code2,
  Cloud,
  MessageSquare,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Briefcase,
  Network,
  UserCheck,
  Star,
  BookOpen,
} from "lucide-react";
import { RadarOverview } from "@/components/dashboard/radar-overview";

const ROLE_DATA: Record<string, { score: number; status: string; rank: string; candidates: string; version: string; date: string }> = {
  "Lead Frontend Engineer": {
    score: 81,
    status: "Good Match",
    rank: "Top 18%",
    candidates: "12,542",
    version: "v4.2.1",
    date: "May 18, 2024",
  },
  "Full Stack Architect": {
    score: 76,
    status: "Moderate Match",
    rank: "Top 24%",
    candidates: "8,920",
    version: "v4.2.1",
    date: "May 18, 2024",
  },
  "Senior Backend Engineer": {
    score: 84,
    status: "Strong Match",
    rank: "Top 12%",
    candidates: "15,310",
    version: "v4.2.0",
    date: "May 15, 2024",
  },
  "AI/ML Specialist": {
    score: 70,
    status: "Developing Match",
    rank: "Top 35%",
    candidates: "6,410",
    version: "v4.1.8",
    date: "May 10, 2024",
  },
};

export function BenchmarkDashboard() {
  const [targetRole, setTargetRole] = useState("Lead Frontend Engineer");
  const [viewMode, setViewMode] = useState<"radar" | "table">("radar");
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  const currentRoleInfo = ROLE_DATA[targetRole] || ROLE_DATA["Lead Frontend Engineer"];

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-slate-100 print:p-0 print:bg-white print:text-black">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white print:text-black">
            Benchmark <span className="text-violet-400 print:text-violet-700">Compare</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1 print:text-slate-600">
            Compare your Capability Genome against industry role benchmarks.
          </p>
        </div>

        {/* Right Header Toolbar Controls */}
        <div className="flex items-center gap-3 self-start lg:self-auto print:hidden">
          {/* Target Role Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 text-xs font-semibold text-slate-300 transition-all"
            >
              <span className="text-slate-500">Target Role</span>
              <span className="text-slate-100 font-bold">{targetRole}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#0e142a] border border-[#1e2648] shadow-2xl py-1 z-50 text-xs">
                {Object.keys(ROLE_DATA).map((role) => (
                  <button
                    key={role}
                    onClick={() => {
                      setTargetRole(role);
                      setIsRoleMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 hover:bg-violet-600/20 transition-colors font-semibold ${
                      targetRole === role ? "text-violet-400 bg-violet-600/10 font-bold" : "text-slate-300"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Download Report Button */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* ── Top Match Summary Banner ───────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col lg:flex-row items-center justify-between gap-6 print:border-slate-300 print:bg-slate-50">
        {/* Donut Score & Status */}
        <div className="flex items-center gap-6 w-full lg:w-auto">
          {/* Donut Ring Meter */}
          <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800 print:text-slate-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-indigo-500"
                strokeDasharray={`${currentRoleInfo.score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-xl font-extrabold text-white print:text-black leading-none block">
                {currentRoleInfo.score}%
              </span>
              <span className="text-[8px] text-slate-400 uppercase font-semibold">Match Score</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-emerald-400">{currentRoleInfo.status}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-400 print:text-slate-600 max-w-sm leading-relaxed">
              You are aligned with the <strong className="text-slate-200">{targetRole}</strong> role requirements.
            </p>
          </div>
        </div>

        {/* 4 Metadata Columns Across */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs w-full lg:w-auto border-t lg:border-t-0 border-[#1b2345] pt-4 lg:pt-0">
          {/* Col 1 */}
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase">
              <Trophy className="w-3 h-3 text-violet-400" />
              <span>Ranking</span>
            </div>
            <div className="text-sm font-extrabold text-white print:text-black">{currentRoleInfo.rank}</div>
          </div>

          {/* Col 2 */}
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase">
              <Users className="w-3 h-3 text-indigo-400" />
              <span>Candidates Compared</span>
            </div>
            <div className="text-sm font-extrabold text-white print:text-black">{currentRoleInfo.candidates}</div>
          </div>

          {/* Col 3 */}
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase">
              <GitBranch className="w-3 h-3 text-blue-400" />
              <span>Benchmark Version</span>
            </div>
            <div className="text-sm font-extrabold text-white print:text-black">{currentRoleInfo.version}</div>
          </div>

          {/* Col 4 */}
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase">
              <Calendar className="w-3 h-3 text-amber-400" />
              <span>Last Updated</span>
            </div>
            <div className="text-sm font-extrabold text-white print:text-black">{currentRoleInfo.date}</div>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Capability Comparison & About Benchmark (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Capability Comparison Card */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Capability Comparison</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs print:hidden">
                <button
                  onClick={() => setViewMode("radar")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    viewMode === "radar"
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Radar View
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    viewMode === "table"
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Table View
                </button>
              </div>
            </div>

            {/* Radar View Display */}
            {viewMode === "radar" ? (
              <div className="py-2">
                <RadarOverview />
              </div>
            ) : (
              /* Table View Display */
              <div className="space-y-2 py-2 text-xs">
                <div className="grid grid-cols-3 p-2 font-bold text-slate-400 border-b border-[#1b2345]">
                  <span>Competency Vector</span>
                  <span className="text-center">Your Score</span>
                  <span className="text-right">Industry Benchmark</span>
                </div>
                {[
                  { name: "Technical Depth", score: 85, benchmark: 80 },
                  { name: "Execution Capability", score: 88, benchmark: 85 },
                  { name: "Problem Solving", score: 92, benchmark: 85 },
                  { name: "Learning Adaptability", score: 95, benchmark: 80 },
                  { name: "Communication", score: 75, benchmark: 85 },
                  { name: "Systems Thinking", score: 78, benchmark: 80 },
                  { name: "Business Thinking", score: 72, benchmark: 80 },
                ].map((item, idx) => (
                  <div key={idx} className="grid grid-cols-3 p-2 rounded-lg bg-[#0e142a] border border-[#1e2648]">
                    <span className="font-semibold text-slate-200">{item.name}</span>
                    <span className="text-center font-bold text-emerald-400">{item.score}/100</span>
                    <span className="text-right text-slate-400">{item.benchmark}/100</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* About This Benchmark Card */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              About This Benchmark
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              This benchmark is built using real-time data from job descriptions, hiring trends, and top performer profiles for {targetRole} roles.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              {/* Stat 1 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] space-y-1">
                <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-1">
                  <Briefcase className="w-3.5 h-3.5" />
                </div>
                <div className="text-[10px] text-slate-400">Data Sources</div>
                <div className="font-bold text-slate-100">12,458 job postings</div>
              </div>

              {/* Stat 2 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] space-y-1">
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-1">
                  <Network className="w-3.5 h-3.5" />
                </div>
                <div className="text-[10px] text-slate-400">Skills Mapped</div>
                <div className="font-bold text-slate-100">243 skills &amp; competencies</div>
              </div>

              {/* Stat 3 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] space-y-1">
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-1">
                  <UserCheck className="w-3.5 h-3.5" />
                </div>
                <div className="text-[10px] text-slate-400">Top Performers Analyzed</div>
                <div className="font-bold text-slate-100">1,287 professionals</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Gap Analysis, Top Strengths, Role Fit Insights (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Gap Analysis Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Gap Analysis</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Item 1 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/30 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">System Design</div>
                    <div className="text-[10px] text-slate-400">Industry Benchmark: 80/100</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-200">55/100</div>
                  <div className="text-[11px] font-extrabold text-rose-400">-25 pts</div>
                </div>
              </div>

              {/* Item 2 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/30 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">Advanced Algorithms</div>
                    <div className="text-[10px] text-slate-400">Industry Benchmark: 80/100</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-200">60/100</div>
                  <div className="text-[11px] font-extrabold text-rose-400">-20 pts</div>
                </div>
              </div>

              {/* Item 3 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-blue-500/30 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">Cloud &amp; DevOps</div>
                    <div className="text-[10px] text-slate-400">Industry Benchmark: 80/100</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-200">65/100</div>
                  <div className="text-[11px] font-extrabold text-rose-400">-15 pts</div>
                </div>
              </div>

              {/* Item 4 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/30 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">Leadership Collaboration</div>
                    <div className="text-[10px] text-slate-400">Industry Benchmark: 80/100</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-200">72/100</div>
                  <div className="text-[11px] font-extrabold text-rose-400">-8 pts</div>
                </div>
              </div>

              {/* Item 5 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-emerald-500/30 transition-all flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">Communication</div>
                    <div className="text-[10px] text-slate-400">Industry Benchmark: 85/100</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-200">88/100</div>
                  <div className="text-[11px] font-extrabold text-emerald-400">+3 pts</div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1b2345]">
              <Link
                href="/recommendations"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View all gap analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Your Top Strengths Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Your Top Strengths</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Item 1 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2 text-slate-200">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Learning Adaptability</span>
                  </div>
                  <span className="text-slate-100 font-bold">95/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[95%]" />
                </div>
              </div>

              {/* Item 2 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Problem Solving</span>
                  </div>
                  <span className="text-slate-100 font-bold">92/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[92%]" />
                </div>
              </div>

              {/* Item 3 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2 text-slate-200">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Execution Capability</span>
                  </div>
                  <span className="text-slate-100 font-bold">88/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[88%]" />
                </div>
              </div>

              {/* Item 4 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2 text-slate-200">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Communication</span>
                  </div>
                  <span className="text-slate-100 font-bold">75/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[75%]" />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1b2345]">
              <Link
                href="/genome"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View all strengths</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Role Fit Insights Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <span>Role Fit Insights</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>

            <div className="flex items-start gap-3 pt-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400/20 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-300 leading-relaxed">
                You have strong frontend fundamentals and problem solving skills. Improving system design knowledge and cloud exposure will significantly boost your match score for {targetRole}.
              </p>
            </div>

            <div className="pt-2 border-t border-[#1b2345]">
              <Link
                href="/recommendations"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View recommended roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
