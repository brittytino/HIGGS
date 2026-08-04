"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Info,
  CheckCircle2,
  ArrowRight,
  Trophy,
  Code2,
  Cloud,
  MessageSquare,
  Star,
  TrendingUp,
  Layers,
  Check,
  Loader2,
  Brain,
  Sparkles,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { competencyDisplayName } from "@/lib/api";
import type {
  GenomeData,
  BenchmarkComparison,
  BenchmarkGap,
  BenchmarkRole,
} from "@/lib/api";

// ── Types ─────────────────────────────────────────────────────────────────────

type ActionFilter = "all" | "high" | "medium" | "quick";

interface ActionCardItem {
  id: string;
  title: string;
  desc: string;
  impact: "high" | "medium" | "quick";
  impactBadge: string;
  resources: number;
  skills: string;
  gain: string;
  time: string;
  icon: any;
}

export interface RecommendationsDashboardProps {
  genomeData: GenomeData | null;
  benchmarkData: BenchmarkComparison | null;
  availableRoles: BenchmarkRole[];
  initialRole: string;
}

// ─── HARDCODED DATA — HIDDEN, kept for reference only, not rendered ────────────
/*
const ACTION_CARDS: ActionCardItem[] = [
  { id: "act-1", title: "Master System Design Fundamentals", desc: "Learn scalable system design concepts and architectural patterns.", impact: "high", impactBadge: "High Impact", resources: 12, skills: "System Design, Scalability, Architecture", gain: "+6-8%", time: "3-4 weeks", icon: Trophy },
  { id: "act-2", title: "Strengthen Advanced Algorithms", desc: "Deepen your knowledge of advanced algorithms and data structures.", impact: "high", impactBadge: "High Impact", resources: 15, skills: "Algorithms, Problem Solving, Optimization", gain: "+5-7%", time: "4-6 weeks", icon: Code2 },
  { id: "act-3", title: "Explore Cloud & DevOps", desc: "Gain hands-on experience with cloud infrastructure and DevOps tools.", impact: "medium", impactBadge: "Medium Impact", resources: 10, skills: "AWS, Docker, CI/CD, DevOps", gain: "+3-5%", time: "2-3 weeks", icon: Cloud },
  { id: "act-4", title: "Improve Communication Skills", desc: "Enhance technical communication and presentation skills.", impact: "quick", impactBadge: "Quick Win", resources: 8, skills: "Communication, Storytelling, Collaboration", gain: "+2-3%", time: "2 weeks", icon: MessageSquare },
];

const ROLES = [
  "Lead Frontend Engineer",
  "Full Stack Architect",
  "Senior Backend Engineer",
  "AI/ML Specialist",
];

// Hardcoded stats removed:
// - overallFitScore: 81 (was hardcoded)
// - potentialImprovement: +18% (was hardcoded)
// - Top Strength: "Execution Capability (88/100)" (was hardcoded)
// - Biggest Opportunity: "System Design (-25 pts gap)" (was hardcoded)
// - AI Insight text (was hardcoded generic copy)
// - Development Roadmap phases (were hardcoded)
// - Priority Focus Areas: System Design, Advanced Algorithms, Cloud & DevOps (were hardcoded)
*/

// ─── Competency → icon + skills mapping ───────────────────────────────────────
const COMP_ICONS: Record<string, any> = {
  Technical_Depth: Code2,
  Systems_Thinking: Layers,
  Problem_Solving: Trophy,
  Communication: MessageSquare,
  Execution_Capability: TrendingUp,
  Learning_Adaptability: Star,
  Leadership_Collaboration: Star,
  Business_Thinking: Cloud,
};

const COMP_SKILLS: Record<string, string> = {
  Technical_Depth: "Programming, Architecture, Tools",
  Systems_Thinking: "System Design, Scalability, Patterns",
  Problem_Solving: "Algorithms, Analysis, Debugging",
  Communication: "Technical Writing, Presentation, Collaboration",
  Execution_Capability: "Project Management, Delivery, Agile",
  Learning_Adaptability: "Self-Learning, Adaptability, Growth",
  Leadership_Collaboration: "Leadership, Team Management, Mentoring",
  Business_Thinking: "Business Strategy, Market Awareness, ROI",
};

// ─── Role-specific curated learning resources (editorial, not model-computed) ─
const ROLE_RESOURCES: Record<
  string,
  { type: string; title: string; platform: string; rating: string; colorClass: string; bgClass: string; borderClass: string }[]
> = {
  SOFTWARE_ENGINEER: [
    { type: "Course", title: "System Design Interview Guide", platform: "Educative", rating: "4.8 ★", colorClass: "text-violet-300", bgClass: "bg-violet-600/20", borderClass: "border-violet-500/30" },
    { type: "Course", title: "Advanced Algorithms", platform: "Coursera", rating: "4.7 ★", colorClass: "text-blue-300", bgClass: "bg-blue-600/20", borderClass: "border-blue-500/30" },
    { type: "Project", title: "Build a Scalable URL Shortener", platform: "GitHub", rating: "890 ★", colorClass: "text-cyan-300", bgClass: "bg-cyan-600/20", borderClass: "border-cyan-500/30" },
  ],
  DATA_SCIENTIST: [
    { type: "Course", title: "Machine Learning Specialization", platform: "Coursera", rating: "4.9 ★", colorClass: "text-violet-300", bgClass: "bg-violet-600/20", borderClass: "border-violet-500/30" },
    { type: "Course", title: "Deep Learning with PyTorch", platform: "fast.ai", rating: "4.8 ★", colorClass: "text-blue-300", bgClass: "bg-blue-600/20", borderClass: "border-blue-500/30" },
    { type: "Project", title: "Kaggle Competition Projects", platform: "Kaggle", rating: "1.2K ★", colorClass: "text-cyan-300", bgClass: "bg-cyan-600/20", borderClass: "border-cyan-500/30" },
  ],
  PRODUCT_MANAGER: [
    { type: "Course", title: "Product Management Fundamentals", platform: "Udemy", rating: "4.6 ★", colorClass: "text-violet-300", bgClass: "bg-violet-600/20", borderClass: "border-violet-500/30" },
    { type: "Course", title: "Strategic Product Leadership", platform: "Reforge", rating: "4.9 ★", colorClass: "text-blue-300", bgClass: "bg-blue-600/20", borderClass: "border-blue-500/30" },
    { type: "Project", title: "Build a Product Roadmap", platform: "Notion", rating: "500 ★", colorClass: "text-cyan-300", bgClass: "bg-cyan-600/20", borderClass: "border-cyan-500/30" },
  ],
  UX_DESIGNER: [
    { type: "Course", title: "Google UX Design Certificate", platform: "Coursera", rating: "4.8 ★", colorClass: "text-violet-300", bgClass: "bg-violet-600/20", borderClass: "border-violet-500/30" },
    { type: "Course", title: "Design Systems with Figma", platform: "Figma", rating: "4.7 ★", colorClass: "text-blue-300", bgClass: "bg-blue-600/20", borderClass: "border-blue-500/30" },
    { type: "Project", title: "Open Source Design Projects", platform: "GitHub", rating: "430 ★", colorClass: "text-cyan-300", bgClass: "bg-cyan-600/20", borderClass: "border-cyan-500/30" },
  ],
  DEVOPS_ENGINEER: [
    { type: "Course", title: "Kubernetes & Docker Mastery", platform: "Udemy", rating: "4.8 ★", colorClass: "text-violet-300", bgClass: "bg-violet-600/20", borderClass: "border-violet-500/30" },
    { type: "Course", title: "AWS Solutions Architect", platform: "A Cloud Guru", rating: "4.7 ★", colorClass: "text-blue-300", bgClass: "bg-blue-600/20", borderClass: "border-blue-500/30" },
    { type: "Project", title: "Build a CI/CD Pipeline", platform: "GitHub", rating: "620 ★", colorClass: "text-cyan-300", bgClass: "bg-cyan-600/20", borderClass: "border-cyan-500/30" },
  ],
};

// ─── Build action cards from real model gap data ───────────────────────────────
function buildActionCards(gaps: BenchmarkGap[]): ActionCardItem[] {
  const significantGaps = gaps
    .filter((g) => g.gapScore < -5)
    .sort((a, b) => a.gapScore - b.gapScore);

  return significantGaps.slice(0, 6).map((gap, i) => {
    const absGap = Math.abs(gap.gapScore);
    const impact: "high" | "medium" | "quick" =
      absGap > 20 ? "high" : absGap > 10 ? "medium" : "quick";
    const gainLow = Math.max(1, Math.round(absGap * 0.3));
    const gainHigh = Math.max(2, Math.round(absGap * 0.6));
    const displayName = competencyDisplayName(gap.competencyName);

    return {
      id: `gap-${i}-${gap.competencyName}`,
      title: `Improve ${displayName}`,
      desc: `Close the ${absGap}-point gap in ${displayName} (current: ${gap.currentScore} → target: ${gap.targetScore}) to advance your role alignment.`,
      impact,
      impactBadge:
        impact === "high"
          ? "High Impact"
          : impact === "medium"
          ? "Medium Impact"
          : "Quick Win",
      resources: Math.max(5, Math.round(absGap * 0.35)),
      skills: COMP_SKILLS[gap.competencyName] ?? displayName,
      gain: `+${gainLow}–${gainHigh}%`,
      time:
        absGap > 20 ? "4–6 weeks" : absGap > 10 ? "2–3 weeks" : "1–2 weeks",
      icon: COMP_ICONS[gap.competencyName] ?? Trophy,
    };
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function RecommendationsDashboard({
  genomeData,
  benchmarkData,
  availableRoles,
  initialRole,
}: RecommendationsDashboardProps) {
  const [filter, setFilter] = useState<ActionFilter>("all");
  const [targetRoleCategory, setTargetRoleCategory] = useState(
    benchmarkData?.roleCategory ?? initialRole
  );
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [localBenchmarkData, setLocalBenchmarkData] =
    useState<BenchmarkComparison | null>(benchmarkData);
  const [isLoadingBenchmark, setIsLoadingBenchmark] = useState(false);
  const [startedActions, setStartedActions] = useState<
    Record<string, boolean>
  >({});

  // ── Client-side role switch: re-fetches benchmark on role change ────────────
  const handleRoleChange = async (roleCategory: string) => {
    if (roleCategory === targetRoleCategory) {
      setIsRoleOpen(false);
      return;
    }
    setTargetRoleCategory(roleCategory);
    setIsRoleOpen(false);
    setIsLoadingBenchmark(true);
    try {
      const data = await fetchWithAuth(
        `/benchmark/compare/${roleCategory}`
      );
      setLocalBenchmarkData(data as BenchmarkComparison);
    } catch (e) {
      console.error("[recommendations] role switch failed:", e);
    } finally {
      setIsLoadingBenchmark(false);
    }
  };

  // ── Model-derived data ──────────────────────────────────────────────────────
  const gaps = localBenchmarkData?.gaps ?? [];
  const overallFitScore = localBenchmarkData?.overallFitScore ?? 0;
  const aiNarrative = localBenchmarkData?.narrative ?? null;

  const significantGaps = useMemo(
    () =>
      gaps.filter((g) => g.gapScore < -5).sort((a, b) => a.gapScore - b.gapScore),
    [gaps]
  );

  // Estimated potential score if significant gaps are closed (weighted estimate)
  const potentialScore = useMemo(() => {
    if (gaps.length === 0) return 0;
    const gain = significantGaps.reduce(
      (s, g) => s + Math.abs(g.gapScore) * 0.45 * g.weight,
      0
    );
    return Math.min(99, Math.round(overallFitScore + gain * 100));
  }, [gaps, overallFitScore, significantGaps]);

  const potentialImprovement = Math.max(0, potentialScore - overallFitScore);

  // Top strength: competency with highest gnnScore from genome
  const topStrength = useMemo(() => {
    if (!genomeData?.competencies?.length) return null;
    return (
      [...genomeData.competencies]
        .filter((c) => c.gnnScore > 0)
        .sort((a, b) => b.gnnScore - a.gnnScore)[0] ?? null
    );
  }, [genomeData]);

  // Biggest opportunity: worst gap (already sorted ascending)
  const biggestOpportunity =
    significantGaps.length > 0 ? significantGaps[0] : null;

  // Priority focus areas: top 3 worst gaps
  const priorityAreas = significantGaps.slice(0, 3);

  // Gemini-generated recommendations if available
  const geminiRecs = localBenchmarkData?.recommendations;

  // Dynamic action cards — prefer Gemini AI generated actions based on OCR details and gaps
  const dynamicActionCards = useMemo(() => {
    if (geminiRecs?.actions && Array.isArray(geminiRecs.actions) && geminiRecs.actions.length > 0) {
      return geminiRecs.actions.map((act, i) => ({
        id: act.id || `gemini-act-${i}`,
        title: act.title,
        desc: act.desc,
        impact: act.impact || "high",
        impactBadge: act.impactBadge || (act.impact === "high" ? "High Impact" : act.impact === "medium" ? "Medium Impact" : "Quick Win"),
        resources: act.resources || 8,
        skills: act.skills || "Technical Depth",
        gain: act.gain || "+8-12%",
        time: act.time || "3-4 weeks",
        icon: COMP_ICONS[act.category || ""] || Trophy,
      }));
    }
    return buildActionCards(gaps);
  }, [geminiRecs, gaps]);

  const filteredActions = useMemo(
    () =>
      dynamicActionCards.filter(
        (card) => filter === "all" || card.impact === filter
      ),
    [dynamicActionCards, filter]
  );

  // Target role display name
  const targetRoleName =
    localBenchmarkData?.role ??
    availableRoles.find((r) => r.roleCategory === targetRoleCategory)
      ?.roleName ??
    targetRoleCategory.replace(/_/g, " ");

  // Match level label
  const matchLevel =
    overallFitScore >= 85
      ? "Excellent Match"
      : overallFitScore >= 70
      ? "Good Match"
      : overallFitScore >= 50
      ? "Fair Match"
      : overallFitScore > 0
      ? "Below Target"
      : "Not Yet Assessed";
  const matchColor =
    overallFitScore >= 70
      ? "text-emerald-400"
      : overallFitScore >= 50
      ? "text-amber-400"
      : "text-slate-400";

  // Development roadmap phases — prefer Gemini AI generated roadmap
  const roadmapPhases = useMemo(() => {
    if (geminiRecs?.roadmap && Array.isArray(geminiRecs.roadmap) && geminiRecs.roadmap.length > 0) {
      return geminiRecs.roadmap.map((ph) => ({
        name: ph.name,
        time: ph.time,
        desc: ph.desc,
        done: Boolean(ph.done),
      }));
    }
    const highGaps = significantGaps.filter((g) => Math.abs(g.gapScore) > 20);
    const medGaps = significantGaps.filter(
      (g) => Math.abs(g.gapScore) <= 20 && Math.abs(g.gapScore) > 10
    );
    return [
      {
        name: "Foundation",
        time: "0 – 4 weeks",
        desc:
          highGaps.length > 0
            ? `Address critical gaps in ${highGaps
                .slice(0, 2)
                .map((g) => competencyDisplayName(g.competencyName))
                .join(" & ")}.`
            : gaps.length === 0
            ? "Upload evidence to build your capability baseline."
            : "Reinforce existing strengths with additional evidence.",
        done: overallFitScore >= 40,
      },
      {
        name: "Core Skills",
        time: "1 – 3 months",
        desc:
          medGaps.length > 0
            ? `Build on ${medGaps
                .slice(0, 2)
                .map((g) => competencyDisplayName(g.competencyName))
                .join(" & ")}.`
            : "Deepen technical and execution capabilities.",
        done: overallFitScore >= 65,
      },
      {
        name: "Advanced",
        time: "3 – 6 months",
        desc: `Target advanced proficiency aligned to ${targetRoleName}.`,
        done: overallFitScore >= 85,
      },
      {
        name: "Mastery",
        time: "6+ months",
        desc: "Sustain elite performance and expand leadership capabilities.",
        done: overallFitScore >= 95,
      },
    ];
  }, [geminiRecs, significantGaps, gaps, overallFitScore, targetRoleName]);

  // AI Insight summary & metrics from Gemini AI
  const displayInsightSummary = geminiRecs?.insight?.summary || aiNarrative || `Your current fit score for ${targetRoleName} is ${overallFitScore}%. Focus on closing the ${significantGaps.length} identified competency gap${significantGaps.length !== 1 ? "s" : ""} to improve alignment with the benchmark.`;
  const displayTopStrength = geminiRecs?.insight?.topStrength || (topStrength ? `${competencyDisplayName(topStrength.competencyName)} (${Math.round(topStrength.gnnScore)}/100)` : "Upload evidence to identify your top strength");
  const displayBiggestOpportunity = geminiRecs?.insight?.biggestOpportunity || (biggestOpportunity ? `${competencyDisplayName(biggestOpportunity.competencyName)} (${biggestOpportunity.gapScore} pts gap)` : "No significant gaps detected");


  // Curated resources keyed by current role
  const resources =
    ROLE_RESOURCES[targetRoleCategory] ?? ROLE_RESOURCES.SOFTWARE_ENGINEER;

  const toggleStartAction = (id: string) => {
    setStartedActions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const hasData = localBenchmarkData !== null && overallFitScore > 0;

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100 print:p-0 print:bg-white print:text-black">
      {/* ── Top Header Controls Bar ──────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white print:text-black">
            AI Recommendations
          </h1>
          <p className="text-sm text-slate-400 mt-1 print:text-slate-600">
            {hasData
              ? `Model-driven actions to close ${significantGaps.length} competency gap${significantGaps.length !== 1 ? "s" : ""} for ${targetRoleName}.`
              : "Personalised actions to strengthen your capabilities and close the gap."}
          </p>
        </div>

        {/* Target Role Dropdown */}
        <div className="flex items-center gap-3 self-start lg:self-auto print:hidden">
          <div className="relative">
            <button
              onClick={() => setIsRoleOpen(!isRoleOpen)}
              disabled={isLoadingBenchmark}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 text-xs font-semibold text-slate-300 transition-all disabled:opacity-60"
            >
              {isLoadingBenchmark && (
                <Loader2 className="w-3.5 h-3.5 text-violet-400 animate-spin" />
              )}
              <span className="text-slate-500">Target Role</span>
              <span className="text-slate-100 font-bold">{targetRoleName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0e142a] border border-[#1e2648] shadow-2xl py-1 z-50 text-xs">
                {availableRoles.length > 0 ? (
                  availableRoles.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => handleRoleChange(role.roleCategory)}
                      className={`w-full text-left px-3.5 py-2.5 hover:bg-violet-600/20 transition-colors ${
                        role.roleCategory === targetRoleCategory
                          ? "text-violet-400 bg-violet-600/10 font-bold"
                          : "text-slate-300 font-semibold"
                      }`}
                    >
                      <div>{role.roleName}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {role.participantCount} participants · v{role.version}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-3.5 py-2.5 text-slate-400">
                    No roles available
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── No-data empty state ──────────────────────────────────────────────── */}
      {!hasData && (
        <div className="p-8 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center">
            <Brain className="w-7 h-7 text-slate-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-200">
              No Model Data Yet
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 max-w-sm leading-relaxed">
              Upload evidence (resume, GitHub, certifications) to let the GNN
              compute your capability genome. Personalised recommendations
              will appear once benchmark gap analysis is available.
            </p>
          </div>
          <Link
            href="/evidence"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-[0_0_14px_rgba(99,102,241,0.35)]"
          >
            <span>Upload Evidence</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* ── Top Summary Banner ───────────────────────────────────────────────── */}
      {hasData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Section 1: Overall Match Score — real overallFitScore from model */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center gap-5 hover:border-indigo-500/30 transition-all">
            {/* Donut ring driven by model overallFitScore */}
            <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-indigo-500"
                  strokeDasharray={`${overallFitScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-xl font-extrabold text-white">
                {overallFitScore}%
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-bold ${matchColor}`}>
                  {matchLevel}
                </span>
                {overallFitScore >= 70 && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                GNN fit score vs{" "}
                <strong className="text-slate-200">{targetRoleName}</strong>{" "}
                benchmark.
              </p>
              <Link
                href="/benchmark"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors pt-1"
              >
                <span>View Benchmark</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Section 2: Potential Improvement — model-estimated from gap analysis */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between hover:border-indigo-500/30 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <span>Potential Improvement</span>
                <Info className="w-3 h-3 text-slate-500" />
              </div>
              <div className="text-3xl font-extrabold text-emerald-400 tracking-tight">
                +{potentialImprovement}%
              </div>
              <div className="text-xs text-slate-400">
                Estimated gain by closing {significantGaps.length} gap
                {significantGaps.length !== 1 ? "s" : ""}
              </div>
            </div>

            {/* Bar chart — heights driven by model scores */}
            <div className="flex items-end gap-3 h-20 pt-2 flex-shrink-0">
              <div className="flex flex-col items-center gap-1">
                <div
                  className="w-6 bg-indigo-600/40 rounded-t-md flex items-end justify-center pb-1"
                  style={{
                    height: `${Math.max(8, Math.round(overallFitScore * 0.64))}px`,
                  }}
                >
                  <span className="text-[9px] font-bold text-slate-300">
                    {overallFitScore}%
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium">
                  Current
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div
                  className="w-6 bg-gradient-to-t from-violet-600 to-indigo-500 rounded-t-md flex items-end justify-center pb-1 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                  style={{
                    height: `${Math.max(16, Math.round(potentialScore * 0.64))}px`,
                  }}
                >
                  <span className="text-[9px] font-bold text-white">
                    {potentialScore}%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-bold">
                  Potential
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Priority Focus Areas — from model's worst gaps */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              <span>Priority Focus Areas</span>
              <Info className="w-3 h-3 text-slate-500" />
            </div>

            <div className="space-y-2 text-xs">
              {priorityAreas.length > 0 ? (
                priorityAreas.map((gap, i) => {
                  const Icon = COMP_ICONS[gap.competencyName] ?? Trophy;
                  const absGap = Math.abs(gap.gapScore);
                  const isHigh = absGap > 20;
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-xl bg-[#0e142a] border border-[#1e2648]"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-violet-400" />
                        <span className="font-semibold text-slate-200">
                          {competencyDisplayName(gap.competencyName)}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                          isHigh
                            ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                            : "bg-amber-500/15 border-amber-500/30 text-amber-300"
                        }`}
                      >
                        {isHigh ? "High Impact" : absGap > 10 ? "Medium Impact" : "Quick Win"}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="py-3 text-center text-slate-500 text-xs">
                  No significant gaps detected
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Main Content Grid ─────────────────────────────────────────────────── */}
      {hasData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Recommended Actions (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-200">
                    Recommended Actions
                  </h3>
                  <p className="text-xs text-slate-400">
                    {dynamicActionCards.length > 0
                      ? `${dynamicActionCards.length} model-driven action${dynamicActionCards.length !== 1 ? "s" : ""} from gap analysis.`
                      : "Smart recommendations based on your gap analysis."}
                  </p>
                </div>

                {/* Action Filters */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs self-start sm:self-auto">
                  {(
                    [
                      { key: "all", label: "All" },
                      { key: "high", label: "High Impact" },
                      { key: "medium", label: "Medium Impact" },
                      { key: "quick", label: "Quick Wins" },
                    ] as const
                  ).map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setFilter(key)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                        filter === key
                          ? "bg-violet-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Cards — from model gap data */}
              <div className="space-y-4 my-3">
                {filteredActions.length > 0 ? (
                  filteredActions.map((card) => {
                    const Icon = card.icon;
                    const isStarted = startedActions[card.id];
                    return (
                      <div
                        key={card.id}
                        className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-500/40 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs font-bold text-slate-100">
                                {card.title}
                              </h4>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  card.impact === "high"
                                    ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                                    : "bg-amber-500/15 border-amber-500/30 text-amber-300"
                                }`}
                              >
                                {card.impactBadge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400">
                              {card.desc}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 pt-1">
                              <span>
                                Resources{" "}
                                <strong className="text-slate-200">
                                  {card.resources}
                                </strong>
                              </span>
                              <span>
                                Skills{" "}
                                <strong className="text-slate-200">
                                  {card.skills}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 border-[#1b2345] pt-2 sm:pt-0 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-[10px] text-slate-400">
                              Estimated Score Gain
                            </div>
                            <div className="text-xs font-extrabold text-emerald-400">
                              {card.gain}
                            </div>
                          </div>
                          <div className="text-right text-[10px] text-slate-400">
                            Time{" "}
                            <span className="font-semibold text-slate-300">
                              🕒 {card.time}
                            </span>
                          </div>
                          <button
                            onClick={() => toggleStartAction(card.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
                              isStarted
                                ? "bg-emerald-600 text-white shadow-sm"
                                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                            }`}
                          >
                            {isStarted ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>In Progress</span>
                              </>
                            ) : (
                              <>
                                <span>Start Now</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">
                      {filter !== "all"
                        ? `No ${filter === "high" ? "high impact" : filter === "medium" ? "medium impact" : "quick win"} gaps detected.`
                        : "No significant competency gaps detected for this role — great shape!"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Roadmap + AI Insight + Resources (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Development Roadmap — phases driven by gap severity & fitScore */}
            <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                  <span>Your Development Roadmap</span>
                  <Info className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </div>

              <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#1b2345]">
                {roadmapPhases.map((phase, i) => (
                  <div key={i} className="relative space-y-0.5">
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        phase.done
                          ? "bg-indigo-600 text-white"
                          : "bg-[#0b1022] border-2 border-slate-600 text-slate-400"
                      }`}
                    >
                      {phase.done && <Check className="w-3 h-3" />}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-bold ${
                          phase.done ? "text-slate-100" : "text-slate-300"
                        }`}
                      >
                        Phase {i + 1}: {phase.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {phase.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {phase.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#1b2345]">
                <Link
                  href="/genome"
                  className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
                >
                  <span>View Full Genome Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* AI Insight — generated by Google Gemini API */}
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span>AI Insight</span>
                <span className="px-2 py-0.5 text-[10px] rounded-full bg-violet-600/20 text-violet-300 border border-violet-500/30 font-semibold">
                  Gemini AI
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {displayInsightSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Top Strength — from Gemini AI / genome metrics */}
                <div className="p-3 rounded-xl bg-[#0e142a] border border-emerald-500/30 space-y-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                    <Star className="w-3 h-3 fill-emerald-400/30" />
                    <span>Top Strength</span>
                  </div>
                  <div className="text-xs font-bold text-slate-100">
                    {displayTopStrength}
                  </div>
                </div>

                {/* Biggest Opportunity — from Gemini AI / gap analysis */}
                <div className="p-3 rounded-xl bg-[#0e142a] border border-violet-500/30 space-y-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-violet-400">
                    <TrendingUp className="w-3 h-3" />
                    <span>Biggest Opportunity</span>
                  </div>
                  <div className="text-xs font-bold text-slate-100">
                    {displayBiggestOpportunity}
                  </div>
                </div>
              </div>
            </div>


            {/* Recommended Resources — curated by target role */}
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                  Recommended Resources For You
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {resources.map((r, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 transition-all flex flex-col justify-between space-y-2"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9px] font-bold border self-start ${r.bgClass} ${r.colorClass} ${r.borderClass}`}
                    >
                      {r.type}
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-slate-100 leading-snug">
                        {r.title}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {r.platform}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-amber-400 font-bold pt-1">
                      <span>{r.rating}</span>
                      <span className="text-slate-400 font-normal text-[14px]">
                        +
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
