"use client";

import { useState, useCallback } from "react";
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
  MessageSquare,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Briefcase,
  Network,
  Star,
  Loader2,
} from "lucide-react";
import { RadarOverview } from "@/components/dashboard/radar-overview";
import { fetchWithAuth } from "@/lib/api-client";
import {
  competencyDisplayName,
  type BenchmarkRole,
  type BenchmarkComparison,
  type BenchmarkGap,
  type GenomeData,
} from "@/lib/api";

interface BenchmarkDashboardProps {
  roles: BenchmarkRole[];
  genome: GenomeData | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function fitStatus(score: number): string {
  if (score >= 85) return "Strong Match";
  if (score >= 70) return "Good Match";
  if (score >= 55) return "Moderate Match";
  return "Developing Match";
}

function gapColor(gap: number): string {
  if (gap > 0) return "emerald";
  if (gap > -15) return "amber";
  return "rose";
}

// ── Component ──────────────────────────────────────────────────────────────

export function BenchmarkDashboard({ roles, genome }: BenchmarkDashboardProps) {
  const [selectedRole, setSelectedRole] = useState<BenchmarkRole | null>(roles[0] ?? null);
  const [comparison, setComparison] = useState<BenchmarkComparison | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"radar" | "table">("radar");

  const runComparison = useCallback(async (role: BenchmarkRole) => {
    setSelectedRole(role);
    setIsRoleMenuOpen(false);
    setIsLoading(true);
    try {
      const result = await fetchWithAuth(`/benchmark/compare/${role.roleCategory}`);
      setComparison(result);
    } catch (err) {
      console.error("Benchmark comparison failed:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Radar dimensions — use genome scores vs comparison gaps for benchmark line
  const radarDimensions = genome?.competencies.map((c) => {
    const gap = comparison?.gaps.find(
      (g) => g.competencyName.toLowerCase() === c.competencyName.toLowerCase()
    );
    return {
      label: competencyDisplayName(c.competencyName),
      score: c.gnnScore,
      benchmark: gap ? gap.targetScore : 75,
    };
  }) ?? [];

  // Sorted gaps: worst first
  const sortedGaps: BenchmarkGap[] = [...(comparison?.gaps ?? [])].sort(
    (a, b) => a.gapScore - b.gapScore
  );

  // Top strengths: positive gaps or highest scores
  const topStrengths = genome?.competencies
    ? [...genome.competencies].sort((a, b) => b.gnnScore - a.gnnScore).slice(0, 4)
    : [];

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-slate-100">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Benchmark <span className="text-violet-400">Compare</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Compare your Capability Genome against industry role benchmarks.</p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto">
          {/* Role Selector */}
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 text-xs font-semibold text-slate-300 transition-all"
            >
              <span className="text-slate-500">Target Role</span>
              <span className="text-slate-100 font-bold">
                {selectedRole?.roleName ?? "Select a role"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0e142a] border border-[#1e2648] shadow-2xl py-1 z-50 text-xs">
                {roles.length === 0 ? (
                  <p className="px-3.5 py-3 text-slate-400">No roles available yet.</p>
                ) : (
                  roles.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => runComparison(role)}
                      className={`w-full text-left px-3.5 py-2.5 hover:bg-violet-600/20 transition-colors font-semibold ${
                        selectedRole?.id === role.id ? "text-violet-400 bg-violet-600/10 font-bold" : "text-slate-300"
                      }`}
                    >
                      {role.roleName}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => selectedRole && runComparison(selectedRole)}
            disabled={isLoading || !selectedRole}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold disabled:opacity-50 transition-all"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trophy className="w-3.5 h-3.5" />}
            <span>{isLoading ? "Comparing..." : "Run Comparison"}</span>
          </button>

          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* ── Match Banner ─────────────────────────────────────────────────────── */}
      {comparison ? (
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6 w-full lg:w-auto">
            {/* Donut Ring */}
            <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-800" strokeWidth="3.5" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-indigo-500"
                  strokeDasharray={`${comparison.overallFitScore}, 100`}
                  strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute text-center">
                <span className="text-xl font-extrabold text-white leading-none block">{comparison.overallFitScore}%</span>
                <span className="text-[8px] text-slate-400 uppercase font-semibold">Match</span>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-emerald-400">{fitStatus(comparison.overallFitScore)}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                You are compared against the <strong className="text-slate-200">{comparison.role}</strong> role.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs w-full lg:w-auto border-t lg:border-t-0 border-[#1b2345] pt-4 lg:pt-0">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase"><Trophy className="w-3 h-3 text-violet-400" /><span>Role</span></div>
              <div className="text-sm font-extrabold text-white">{comparison.role}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase"><Users className="w-3 h-3 text-indigo-400" /><span>Gaps Found</span></div>
              <div className="text-sm font-extrabold text-white">{comparison.gaps.filter(g => g.gapScore < 0).length}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase"><GitBranch className="w-3 h-3 text-blue-400" /><span>Benchmark v</span></div>
              <div className="text-sm font-extrabold text-white">v{comparison.benchmarkVersion}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold uppercase"><Calendar className="w-3 h-3 text-amber-400" /><span>Compared At</span></div>
              <div className="text-sm font-extrabold text-white">
                {new Date(comparison.comparedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-[#0b1022] border border-dashed border-[#1b2345] flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200">Select a role and run a comparison</p>
            <p className="text-xs text-slate-400 mt-1">Choose a target role above to see how your genome stacks up.</p>
          </div>
          {selectedRole && (
            <button
              onClick={() => runComparison(selectedRole)}
              disabled={isLoading}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold transition-all"
            >
              {isLoading ? "Comparing..." : `Compare vs ${selectedRole.roleName}`}
            </button>
          )}
        </div>
      )}

      {/* ── Main Grid ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Radar/Table */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Capability Comparison</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs">
                <button onClick={() => setViewMode("radar")} className={`px-3 py-1 rounded-lg font-semibold transition-all ${viewMode === "radar" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}`}>Radar</button>
                <button onClick={() => setViewMode("table")} className={`px-3 py-1 rounded-lg font-semibold transition-all ${viewMode === "table" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}`}>Table</button>
              </div>
            </div>

            {viewMode === "radar" ? (
              <div className="py-2">
                {radarDimensions.length > 0 ? (
                  <RadarOverview dimensions={radarDimensions} />
                ) : (
                  <p className="text-xs text-slate-400 text-center py-8">Run a comparison to see radar data.</p>
                )}
              </div>
            ) : (
              <div className="space-y-2 py-2 text-xs">
                <div className="grid grid-cols-3 p-2 font-bold text-slate-400 border-b border-[#1b2345]">
                  <span>Competency</span>
                  <span className="text-center">Your Score</span>
                  <span className="text-right">Benchmark</span>
                </div>
                {comparison?.gaps.map((g) => (
                  <div key={g.competencyName} className="grid grid-cols-3 p-2 rounded-lg bg-[#0e142a] border border-[#1e2648]">
                    <span className="font-semibold text-slate-200">{competencyDisplayName(g.competencyName)}</span>
                    <span className={`text-center font-bold text-${gapColor(g.gapScore)}-400`}>{g.currentScore}/100</span>
                    <span className="text-right text-slate-400">{g.targetScore}/100</span>
                  </div>
                )) ?? <p className="text-xs text-slate-400 text-center py-4">No comparison data yet.</p>}
              </div>
            )}
          </div>

          {/* About This Benchmark */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">About This Benchmark</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This benchmark is built using real data from job descriptions, hiring trends, and top performer profiles
              {selectedRole ? ` for ${selectedRole.roleName} roles` : ""}.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              {[
                { icon: Briefcase, color: "violet", label: "Data Sources", value: "Industry job postings" },
                { icon: Network, color: "indigo", label: "Skills Mapped", value: "7 competency vectors" },
                { icon: Users, color: "blue", label: "Benchmark Version", value: selectedRole ? `v${selectedRole.version}` : "—" },
              ].map(({ icon: Icon, color, label, value }) => (
                <div key={label} className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] space-y-1">
                  <div className={`w-7 h-7 rounded-lg bg-${color}-600/20 border border-${color}-500/30 flex items-center justify-center text-${color}-400 mb-1`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-[10px] text-slate-400">{label}</div>
                  <div className="font-bold text-slate-100">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Gap Analysis + Strengths + Narrative */}
        <div className="lg:col-span-5 space-y-6">
          {/* Gap Analysis */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <span>Gap Analysis</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>

            {sortedGaps.length === 0 ? (
              <p className="text-xs text-slate-400">Run a comparison to see gap analysis.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {sortedGaps.slice(0, 5).map((gap) => {
                  const color = gapColor(gap.gapScore);
                  return (
                    <div key={gap.competencyName} className={`p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-${color}-500/30 transition-all flex items-center justify-between gap-3`}>
                      <div>
                        <div className="font-bold text-slate-100">{competencyDisplayName(gap.competencyName)}</div>
                        <div className="text-[10px] text-slate-400">Benchmark: {gap.targetScore}/100</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-200">{gap.currentScore}/100</div>
                        <div className={`text-[11px] font-extrabold text-${color}-400`}>
                          {gap.gapScore >= 0 ? "+" : ""}{gap.gapScore} pts
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-[#1b2345]">
              <Link href="/recommendations" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                <span>View all gap analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Top Strengths from real genome */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <span>Your Top Strengths</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div className="space-y-3 text-xs">
              {topStrengths.map((s) => (
                <div key={s.competencyName} className="space-y-1">
                  <div className="flex items-center justify-between font-semibold">
                    <div className="flex items-center gap-2 text-slate-200">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{competencyDisplayName(s.competencyName)}</span>
                    </div>
                    <span className="text-slate-100 font-bold">{s.gnnScore}/100</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${s.gnnScore}%` }} />
                  </div>
                </div>
              ))}
              {topStrengths.length === 0 && (
                <p className="text-slate-400">Upload evidence to generate your genome first.</p>
              )}
            </div>
            <div className="pt-2 border-t border-[#1b2345]">
              <Link href="/genome" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                <span>View all strengths</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Role Fit Insights — AI Narrative */}
          {comparison?.narrative && (
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Role Fit Insights</span>
              </div>
              <div className="flex items-start gap-3 pt-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400/20 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">{comparison.narrative}</p>
              </div>
              <div className="pt-2 border-t border-[#1b2345]">
                <Link href="/recommendations" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                  <span>View recommended roadmap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
