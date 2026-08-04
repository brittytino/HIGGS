"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import {
  competencyDisplayName,
  computeHiggsScore,
  confidenceLabel,
  type GenomeData,
} from "@/lib/api";

// ── Competency → icon/color map ────────────────────────────────────────────
const COMPETENCY_ICON: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  Technical_Depth: { icon: Code2, color: "violet" },
  Execution_Capability: { icon: Zap, color: "violet" },
  Communication: { icon: MessageSquare, color: "amber" },
  Learning_Adaptability: { icon: BookOpen, color: "blue" },
  Problem_Solving: { icon: Boxes, color: "violet" },
  Systems_Thinking: { icon: Network, color: "blue" },
  Business_Thinking: { icon: TrendingUp, color: "amber" },
};

function getCompetencyIcon(name: string) {
  return COMPETENCY_ICON[name] ?? { icon: Code2, color: "violet" };
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "Expert";
  if (score >= 75) return "Advanced";
  if (score >= 55) return "Intermediate";
  return "Developing";
}

export function GenomeDashboard({ genome }: { genome: GenomeData }) {
  const [viewMode, setViewMode] = useState<"radar" | "matrix">("radar");
  const router = useRouter();
  const [isRecomputing, setIsRecomputing] = useState(false);
  const [recomputeError, setRecomputeError] = useState(false);

  const handleRecompute = async () => {
    setIsRecomputing(true);
    setRecomputeError(false);
    try {
      const { fetchWithAuth } = await import("@/lib/api-client");
      await fetchWithAuth("/api/v1/genome/recompute");
      // Refresh Next.js server component data so new genome scores are shown
      router.refresh();
    } catch (err) {
      console.error("[genome] Recompute failed:", err);
      setRecomputeError(true);
    } finally {
      setIsRecomputing(false);
    }
  };

  const higgsScore = computeHiggsScore(genome.competencies);
  const confPct = Math.round(genome.overallConfidence * 100);
  const confText = confidenceLabel(genome.overallConfidence);

  // Sort competencies for display
  const sortedCompetencies = [...genome.competencies].sort((a, b) => b.gnnScore - a.gnnScore);
  const topInsight = sortedCompetencies[0];
  const lowestCompetency = sortedCompetencies[sortedCompetencies.length - 1];

  // Radar dimensions from real genome
  const radarDimensions = genome.competencies.map((c) => ({
    label: competencyDisplayName(c.competencyName),
    score: c.gnnScore,
    benchmark: 75,
  }));

  // Evidence source type icons for the confidence card
  const sourceIcons = [
    { icon: Github, color: "text-slate-100" },
    { icon: FileText, color: "text-amber-400" },
    { icon: Award, color: "text-orange-400" },
    { icon: Code, color: "text-violet-400" },
    { icon: Briefcase, color: "text-cyan-400" },
  ];

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">Capability Genome</h1>
            <Info className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-200 transition-colors" />
          </div>
          <p className="text-sm text-slate-400 mt-1">Your dynamic AI-computed capability model across {genome.competencies.length} dimensions.</p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300">
            <span>Updated: {new Date(genome.computedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <button
            onClick={handleRecompute}
            disabled={isRecomputing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(99,102,241,0.35)] transition-all disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRecomputing ? "animate-spin" : ""}`} />
            <span>
              {isRecomputing ? "Computing..." : recomputeError ? "Failed — Retry" : "Recompute Genome"}
            </span>
          </button>
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* ── Top Summary Banner ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* GENOME SCORE */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">GENOME SCORE™</div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">{higgsScore}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              {higgsScore >= 800 ? "Industry Ready" : higgsScore >= 700 ? "Developing" : "Getting Started"}
            </span>
          </div>
          <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
            {genome.completedEvidenceCount} verified sources <span className="text-sm">✓</span>
          </div>
        </div>

        {/* GENOME CONFIDENCE */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
            <span>GENOME CONFIDENCE</span>
            <Info className="w-3 h-3 text-slate-500" />
          </div>
          <div className="flex items-center gap-4 my-2">
            <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-800" strokeWidth="3.5" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-blue-500"
                  strokeDasharray={`${confPct}, 100`}
                  strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-[11px] font-bold text-white">{confPct}%</span>
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-400">{confText}</div>
              <div className="text-xs text-slate-400">Based on {genome.evidenceCount} evidence sources</div>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            {sourceIcons.slice(0, Math.min(5, genome.evidenceCount)).map(({ icon: Icon, color }, i) => (
              <div key={i} className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center">
                <Icon className={`w-3 h-3 ${color}`} />
              </div>
            ))}
            {genome.evidenceCount > 5 && (
              <span className="text-[11px] font-semibold text-slate-400 ml-1">+{genome.evidenceCount - 5} more</span>
            )}
          </div>
        </div>

        {/* MODEL VERSION */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between hover:border-indigo-500/30 transition-all relative overflow-hidden">
          <div className="space-y-1 z-10">
            <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">MODEL VERSION</div>
            <div className="text-3xl font-extrabold text-violet-400 tracking-tight">v{genome.version}</div>
            <div className="text-xs text-slate-400 max-w-[160px]">
              {new Date(genome.computedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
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

      {/* ── Main Content Grid ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Radar + History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-200">Capability Genome Overview</h3>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                <button
                  onClick={() => setViewMode("radar")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${viewMode === "radar" ? "bg-violet-600 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
                >Radar</button>
                <button
                  onClick={() => setViewMode("matrix")}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${viewMode === "matrix" ? "bg-violet-600 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
                >Matrix</button>
              </div>
            </div>

            {viewMode === "radar" ? (
              <div className="py-2"><RadarOverview dimensions={radarDimensions} /></div>
            ) : (
              <div className="space-y-2 py-2 text-xs">
                <div className="grid grid-cols-3 p-2 font-bold text-slate-400 border-b border-[#1b2345]">
                  <span>Competency</span>
                  <span className="text-center">Your Score</span>
                  <span className="text-right">Confidence</span>
                </div>
                {genome.competencies.map((c) => (
                  <div key={c.competencyName} className="grid grid-cols-3 p-2 rounded-lg bg-[#0e142a] border border-[#1e2648]">
                    <span className="font-semibold text-slate-200">{competencyDisplayName(c.competencyName)}</span>
                    <span className="text-center font-bold text-emerald-400">{c.gnnScore}/100</span>
                    <span className="text-right text-slate-400">{Math.round(c.confidenceInterval * 100)}%</span>
                  </div>
                ))}
              </div>
            )}

            <button className="absolute bottom-5 right-5 p-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-400 hover:text-white transition-all">
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Version History */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345]">
            <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-3">VERSION HISTORY</div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0e142a] border border-indigo-500/30">
                <span className="font-bold text-violet-300 font-mono">v{genome.version}</span>
                <span className="text-slate-400">
                  {new Date(genome.computedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-violet-600/30 text-violet-300 text-[10px] font-bold border border-violet-500/30">Current</span>
              </div>
              <div className="flex items-center justify-between p-2 text-slate-400">
                <span className="font-medium font-mono text-slate-300">v{Math.max(1, genome.version - 1)}</span>
                <span>Previous version</span>
                <span className="w-12" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Competency Vectors + AI Insight */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                <span>COMPETENCY VECTORS</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <Link href="/benchmark" className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">Compare</Link>
            </div>

            <div className="space-y-4">
              {sortedCompetencies.map((c, i) => {
                const { icon: Icon, color } = getCompetencyIcon(c.competencyName);
                const isTop = i === 0;
                return (
                  <Link
                    key={c.competencyName}
                    href={`/genome/${c.competencyName.toLowerCase().replace(/_/g, "-")}`}
                    className={`flex items-center justify-between gap-3 text-xs group cursor-pointer p-1.5 rounded-xl transition-colors ${
                      isTop
                        ? "bg-indigo-500/10 border border-indigo-500/30 hover:border-indigo-400/50 shadow-[0_0_12px_rgba(99,102,241,0.15)]"
                        : "hover:bg-indigo-500/10"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl bg-${color}-600/20 border border-${color}-500/30 flex items-center justify-center text-${color}-400 flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200 group-hover:text-violet-300 transition-colors">
                          {competencyDisplayName(c.competencyName)}
                          {isTop && <span className="ml-1.5 px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-indigo-500/20 text-indigo-300 uppercase">Top</span>}
                        </span>
                        <span className="font-extrabold text-white">{c.gnnScore}/100</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Confidence {Math.round(c.confidenceInterval * 100)}% · {getScoreLabel(c.gnnScore)}
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r from-${color === "amber" ? "amber" : "indigo"}-500 to-violet-500 transition-all duration-700`}
                          style={{ width: `${c.gnnScore}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* AI Insight Summary */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI INSIGHT SUMMARY</span>
            </div>
            {topInsight && (
              <p className="text-xs text-slate-300 leading-relaxed">
                You demonstrate strong <strong className="text-white">{competencyDisplayName(topInsight.competencyName)}</strong> ({topInsight.gnnScore}/100).
                {lowestCompetency && lowestCompetency.competencyName !== topInsight.competencyName && (
                  <> Your <strong className="text-amber-400">{competencyDisplayName(lowestCompetency.competencyName)}</strong> ({lowestCompetency.gnnScore}/100) has the most room to grow.</>
                )}
              </p>
            )}
            <div className="p-3 rounded-xl bg-[#0e142a] border border-indigo-500/20 text-xs text-slate-300 leading-relaxed">
              {lowestCompetency && lowestCompetency.competencyName !== topInsight?.competencyName
                ? `Focus on improving ${competencyDisplayName(lowestCompetency.competencyName)} to become a more well-rounded professional.`
                : "Upload more evidence to unlock deeper AI insights and recommendations."}
            </div>
            <Link href="/recommendations" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors pt-1">
              <span>View detailed insights</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
