"use client";

import { useState, useMemo } from "react";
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
  Eye,
  EyeOff,
  Cpu,
  Zap,
} from "lucide-react";
import { type Competency, type BenchmarkGap, confidenceLabel, evidenceCategory } from "@/lib/api";

export interface ExtractedSkill {
  skillName: string;
  category: string;
  demonstratedConfidence: number;
  ontologyRef: string;
  evidenceTitle?: string;
}

export interface UserEvidenceRecord {
  id: string;
  userId: string;
  sourceType: string;
  status: string;
  cloudinaryUrl?: string;
  sourceUrl?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface CompetencyDetailProps {
  competencyName?: string;
  competencyKey?: string;
  /** Live competency data from the genome. Null when the genome has no data yet. */
  competency?: Competency | null;
  /** Claude-generated narration for this competency (Layer 3). */
  narration?: string;
  /** User uploaded evidence records */
  evidenceList?: UserEvidenceRecord[];
  /** Benchmark gap data for this specific competency — used for model-driven recommendation pts. */
  gapData?: BenchmarkGap | null;
  /** Raw skill nodes from the Neo4j graph (via genome.graph.skills) — primary source of truth. */
  graphSkills?: Array<Record<string, unknown>>;
}

export function CompetencyDetail({
  competencyName = "Technical Depth",
  competencyKey = "Technical_Depth",
  competency,
  narration,
  evidenceList = [],
  gapData,
  graphSkills = [],
}: CompetencyDetailProps) {
  const [timeRange, setTimeRange] = useState<"3M" | "6M" | "1Y" | "ALL">("3M");
  const [showSampleData, setShowSampleData] = useState(false);

  // ── Extract all skills from user evidence records (Layer 1) ─────────────────
  const allExtractedSkills = useMemo(() => {
    if (!evidenceList || !Array.isArray(evidenceList)) return [];
    const skillsList: ExtractedSkill[] = [];
    evidenceList.forEach((rec) => {
      let meta: Record<string, any> = {};
      if (typeof rec.metadata === "string") {
        try {
          meta = JSON.parse(rec.metadata);
        } catch {
          meta = {};
        }
      } else if (rec.metadata && typeof rec.metadata === "object") {
        meta = rec.metadata;
      }

      const filename = meta.filename || meta.original_filename || meta.repoName || rec.sourceType;
      const skills = (Array.isArray(meta.skills) ? meta.skills : []) as ExtractedSkill[];
      skills.forEach((s) => {
        skillsList.push({
          ...s,
          evidenceTitle: filename,
        });
      });
    });
    return skillsList;
  }, [evidenceList]);

  // ── Filter matching skills for this competency category ────────────────────
  const matchingSkills = useMemo(() => {
    if (!allExtractedSkills.length) return [];
    const key = (competencyKey || competencyName).toLowerCase().replace(/\s+/g, "_");
    return allExtractedSkills.filter((s) => {
      const cat = (s.category || "").toLowerCase();
      const ref = (s.ontologyRef || "").toLowerCase();
      if (key.includes("technical")) {
        return cat.includes("technical") || cat.includes("inferred") || cat.includes("system") || ref.includes("technical") || !cat;
      }
      if (key.includes("system")) {
        return cat.includes("system") || cat.includes("technical") || cat.includes("architecture") || ref.includes("system");
      }
      if (key.includes("communication")) {
        return cat.includes("communication") || cat.includes("writing") || ref.includes("communication");
      }
      if (key.includes("execution")) {
        return cat.includes("execution") || cat.includes("agile") || cat.includes("pm") || ref.includes("execution");
      }
      if (key.includes("problem")) {
        return cat.includes("problem") || cat.includes("analysis") || ref.includes("problem");
      }
      if (key.includes("learning")) {
        return cat.includes("learning") || cat.includes("adaptability") || ref.includes("learning");
      }
      if (key.includes("leadership")) {
        return cat.includes("leadership") || cat.includes("soft") || ref.includes("leadership");
      }
      return true;
    });
  }, [allExtractedSkills, competencyKey, competencyName]);

  // ── Build skills from Neo4j graph nodes (primary source) ───────────────────
  const graphExtractedSkills = useMemo(() => {
    if (!graphSkills || !Array.isArray(graphSkills)) return [];
    const key = (competencyKey || competencyName).toLowerCase().replace(/\s+/g, "_");
    return graphSkills
      .map((node) => {
        const props = (node as any)?.properties ?? node;
        return {
          skillName: (props.skillName ?? props.skill_name ?? "") as string,
          ontologyRef: (props.ontologyRef ?? props.ontology_ref ?? "") as string,
          category: (props.category ?? "") as string,
          demonstratedConfidence: Number(props.demonstratedConfidence ?? props.confidence ?? 0.65),
        } as ExtractedSkill;
      })
      .filter((s) => {
        if (!s.skillName) return false;
        const cat = s.category.toLowerCase();
        const ref = s.ontologyRef.toLowerCase();
        if (key.includes("technical")) {
          return cat.includes("technical") || cat.includes("inferred") || cat.includes("system") || ref.includes("technical") || !cat;
        }
        if (key.includes("system")) {
          return cat.includes("system") || cat.includes("technical") || cat.includes("architecture") || ref.includes("system");
        }
        if (key.includes("communication")) {
          return cat.includes("communication") || cat.includes("writing") || ref.includes("communication");
        }
        if (key.includes("execution")) {
          return cat.includes("execution") || cat.includes("agile") || cat.includes("pm") || ref.includes("execution");
        }
        if (key.includes("problem")) {
          return cat.includes("problem") || cat.includes("analysis") || ref.includes("problem");
        }
        if (key.includes("learning")) {
          return cat.includes("learning") || cat.includes("adaptability") || ref.includes("learning");
        }
        if (key.includes("leadership")) {
          return cat.includes("leadership") || cat.includes("soft") || ref.includes("leadership");
        }
        return true;
      });
  }, [graphSkills, competencyKey, competencyName]);

  // Filter user evidence items — show all records (any status) so users can see what's uploaded
  const userEvidenceItems = useMemo(() => {
    if (!evidenceList || !Array.isArray(evidenceList)) return [];
    return evidenceList;
  }, [evidenceList]);

  // ── Model-computed score and confidence (Layer 2 GNN only) ─────────────────
  // NOTE: Range-based calculatedSkillScore removed — only real GNN model outputs are shown.
  // When no evidence is uploaded (gnnScore === 0), displayScore is 0, never fabricated.

  const displayScore = competency && competency.gnnScore > 0
    ? Math.round(competency.gnnScore)
    : 0; // 0 = no model score yet; not approximated via range arithmetic

  const displayConfidence = competency && competency.confidenceInterval && competency.confidenceInterval > 0
    ? Math.round(competency.confidenceInterval * 100)
    : 0; // 0 = no confidence data yet

  const displayLevel = displayScore >= 85 ? "Expert" : displayScore >= 70 ? "Advanced" : displayScore >= 50 ? "Intermediate" : displayScore > 0 ? "Developing" : "Unrated";

  // SVG Y coordinate for current score (top=5 → score=100, bottom=105 → score=0)
  const scoreCy = displayScore > 0 ? Math.round(105 - (displayScore / 100) * 100) : 105;
  const scoreBadgeY = Math.max(scoreCy - 13, 2);

  // ── Merge sources: graph skills (primary) → metadata skills (fallback) ─────
  // graphExtractedSkills comes from Neo4j nodes which are the canonical post-ingestion record.
  // matchingSkills comes from metadata.skills written during evidence processing.
  // We deduplicate by ontologyRef, preferring the graph source.
  const displaySkills = useMemo(() => {
    const seenRefs = new Set<string>();
    const merged: ExtractedSkill[] = [];
    // Primary: Neo4j graph skills (authoritative post-ingestion)
    for (const s of graphExtractedSkills) {
      if (s.skillName && !seenRefs.has(s.ontologyRef)) {
        seenRefs.add(s.ontologyRef);
        merged.push(s);
      }
    }
    // Secondary: metadata-embedded skills (fallback when graph is empty)
    for (const s of matchingSkills) {
      if (s.skillName && !seenRefs.has(s.ontologyRef)) {
        seenRefs.add(s.ontologyRef);
        merged.push(s);
      }
    }
    // Tertiary: all extracted skills regardless of category filter
    if (merged.length === 0) {
      for (const s of allExtractedSkills) {
        if (s.skillName && !seenRefs.has(s.ontologyRef)) {
          seenRefs.add(s.ontologyRef);
          merged.push(s);
        }
      }
    }
    return merged;
  }, [graphExtractedSkills, matchingSkills, allExtractedSkills]);


  // Model-informed recommendations: evidence-type gaps detected from real data
  // Estimated pts derived from benchmark gapData when available (not hardcoded).
  const dynamicRecommendations = useMemo(() => {
    const recs = [];
    const hasGithub = evidenceList.some((e) => e.sourceType === "GITHUB");
    const hasCert = evidenceList.some((e) => e.sourceType === "CERTIFICATION");
    // Compute pts from real gap magnitude if benchmark data is available
    const absGap = gapData ? Math.abs(gapData.gapScore) : 0;
    const githubPts = absGap > 0 ? `+${Math.max(1, Math.round(absGap * 0.15))} pts` : "+10 pts";
    const certPts   = absGap > 0 ? `+${Math.max(1, Math.round(absGap * 0.18))} pts` : "+12 pts";
    const docPts    = absGap > 0 ? `+${Math.max(1, Math.round(absGap * 0.12))} pts` : "+8 pts";

    if (!hasGithub) {
      recs.push({
        title: "Connect active GitHub repositories",
        subtitle: "Enable code embeddings & commit cadence analysis to boost execution score",
        pts: githubPts,
        href: "/evidence",
      });
    }
    if (!hasCert) {
      recs.push({
        title: "Upload Cloud or Technical Certification",
        subtitle: "Add AWS, Azure, or GCP credentials to boost confidence multiplier",
        pts: certPts,
        href: "/evidence",
      });
    }
    if (displaySkills.length < 5) {
      recs.push({
        title: `Upload detailed project docs for ${competencyName}`,
        subtitle: `Increase skill node density to reach Expert rating in ${competencyName}`,
        pts: docPts,
        href: "/evidence",
      });
    }
    return recs.slice(0, 2);
  }, [evidenceList, displaySkills, competencyName, gapData]);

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
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>{competencyName}</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-violet-600/20 text-violet-400 border border-violet-500/30 font-semibold flex items-center gap-1">
                <Cpu className="w-3 h-3 text-violet-400" />
                <span>3-Layer CIM Model Active</span>
              </span>
            </h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              displayScore > 0 ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400" : "bg-slate-800 border border-slate-700 text-slate-400"
            }`}>
              {displayLevel}
            </span>
          </div>

          <p className="text-sm text-slate-400 mt-1">
            Computed capability metrics powered by L1 OCR/NER extraction, L2 GNN Knowledge Graph, and L3 Claude Narration.
          </p>
        </div>

        {/* Right Toolbar */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          {/* Sample Demo Data Toggle */}
          <button
            onClick={() => setShowSampleData((prev) => !prev)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
              showSampleData
                ? "bg-violet-600/20 text-violet-300 border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.2)]"
                : "bg-[#0e142a] text-slate-400 border-[#1e2648] hover:text-slate-200 hover:border-slate-600"
            }`}
            title="Toggle sample demo data"
          >
            {showSampleData ? <Eye className="w-3.5 h-3.5 text-violet-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            <span>{showSampleData ? "Sample Demo Data Shown" : "Sample Demo Data Hidden"}</span>
          </button>

          {/* Download Report Button */}
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all">
            <Download className="w-3.5 h-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* ── Top Row Grid (3 Cards Across) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: COMPETENCY SCORE (Layer 2 GNN) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>LAYER 2 GNN COMPETENCY SCORE</span>
              </div>
            </div>

            <div className="flex items-center justify-between my-2">
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl lg:text-5xl font-extrabold text-indigo-400 tracking-tight">
                    {displayScore}
                  </span>
                  <span className="text-sm font-semibold text-slate-500">/100</span>
                </div>
                <div className={`text-sm font-bold mt-1 ${displayScore > 0 ? "text-emerald-400" : "text-slate-400"}`}>
                  {displayLevel}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {userEvidenceItems.length > 0
                    ? `Derived from ${userEvidenceItems.length} evidence source${userEvidenceItems.length !== 1 ? "s" : ""}`
                    : "Upload evidence to compute score"}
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
              GNN CONFIDENCE LEVEL
            </div>
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-2xl font-extrabold text-white">
                {displayConfidence}%
              </span>
              <span className={`font-bold ${displayConfidence > 0 ? "text-emerald-400" : "text-slate-400"}`}>
                {competency && competency.confidenceInterval && competency.confidenceInterval > 0
                  ? confidenceLabel(competency.confidenceInterval)
                  : (displayConfidence > 0 ? "Medium" : "Unrated")}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-700"
                style={{ width: `${displayConfidence}%` }}
              />
            </div>
            <div className="text-xs text-slate-400 pt-1">
              {displaySkills.length > 0
                ? `Mapped across ${displaySkills.length} extracted skill node${displaySkills.length !== 1 ? "s" : ""}`
                : "Upload PDF resumes to extract skill nodes"}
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

            {/* Score Snapshot SVG — shows current model score only (no fabricated historical trend) */}
            <div className="relative h-36 w-full my-2">
              <svg viewBox="0 0 280 110" className="w-full h-full overflow-visible">
                {/* Grid lines */}
                <line x1="0" y1="20" x2="280" y2="20" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <line x1="0" y1="50" x2="280" y2="50" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <line x1="0" y1="80" x2="280" y2="80" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />
                <line x1="0" y1="105" x2="280" y2="105" stroke="rgba(99, 102, 241, 0.1)" strokeDasharray="3,3" />

                {displayScore > 0 ? (
                  <>
                    {/* Horizontal reference line at model score level */}
                    <line x1="15" y1={scoreCy} x2="240" y2={scoreCy} stroke="rgba(139, 92, 246, 0.35)" strokeDasharray="5,3" strokeWidth="1.5" />
                    {/* Pulsing dot at current score */}
                    <circle cx="255" cy={scoreCy} r="6" fill="#c084fc" className="animate-pulse" />
                    {/* Score badge */}
                    <rect x="220" y={scoreBadgeY} width="48" height="15" rx="4" fill="#8b5cf6" />
                    <text x="244" y={scoreBadgeY + 10} textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">
                      {displayScore}/100
                    </text>
                  </>
                ) : (
                  <>
                    {/* No data baseline */}
                    <line x1="15" y1="105" x2="255" y2="105" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="255" cy="105" r="4" fill="#475569" />
                    <text x="135" y="60" textAnchor="middle" fill="#475569" fontSize="9">No model score yet</text>
                    <text x="135" y="74" textAnchor="middle" fill="#3f4f6e" fontSize="7">Upload evidence to compute GNN score</text>
                  </>
                )}

                {/* X-axis: Today only (no fake historical labels) */}
                <text x="255" y="120" fill="#64748b" fontSize="8" textAnchor="middle">Today</text>
              </svg>
            </div>
          </div>

          <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1 pt-3">
            <span>↑ Dynamic GNN score update on evidence ingestion</span>
          </div>
        </div>

        {/* Card 3: EXTRACTED SKILLS & FEATURES (Layer 1 OCR + NER) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>LAYER 1 EXTRACTED SKILLS &amp; FEATURES</span>
              </div>
            </div>

            {displaySkills.length > 0 ? (
              <div className="space-y-3">
                {displaySkills.slice(0, 5).map((skill, idx) => {
                  const pct = Math.round(skill.demonstratedConfidence * 100);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
                          <span className="font-semibold text-slate-200">{skill.skillName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-400">{pct}%</span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : showSampleData ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Analytical Thinking (Sample)</span>
                    <span className="font-bold text-white">94%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[94%]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Logical Reasoning (Sample)</span>
                    <span className="font-bold text-white">91%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[91%]" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-2 border border-dashed border-[#1e2648] rounded-xl p-4">
                <FileText className="w-6 h-6 text-slate-500" />
                <span className="text-xs text-slate-400">No skills extracted for this category yet. Upload your PDF resume to extract skills.</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Extracted via Layer 1 NER Model</span>
            <Link href="/evidence" className="text-violet-400 font-semibold hover:underline">Upload Resume →</Link>
          </div>
        </div>
      </div>

      {/* ── Middle Row Grid (2 Cards Across) ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Card: RECOMMENDATIONS TO IMPROVE */}
        <div className="lg:col-span-12 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>RECOMMENDATIONS TO IMPROVE SCORE</span>
            </div>

            <div className="space-y-3">
              {dynamicRecommendations.map((rec, rIdx) => (
                <div key={rIdx} className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between hover:border-violet-500/40 transition-all group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                        {rec.title}
                      </div>
                      <div className="text-[10px] text-slate-400">{rec.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-bold">
                      {rec.pts}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                  </div>
                </div>
              ))}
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
                <span>EVIDENCE THAT CONTRIBUTES TO THIS COMPETENCY</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {userEvidenceItems.length} Real Source{userEvidenceItems.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Evidence Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1b2345] text-[11px] font-semibold text-slate-400">
                    <th className="pb-3 font-normal">Evidence File</th>
                    <th className="pb-3 font-normal">Type</th>
                    <th className="pb-3 font-normal">Status</th>
                    <th className="pb-3 font-normal text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b2345]/60 text-slate-200">
                  {userEvidenceItems.length > 0 ? (
                    userEvidenceItems.map((rec) => {
                      const meta = (rec.metadata as Record<string, any>) || {};
                      const filename = meta.filename || meta.original_filename || meta.repoName || rec.sourceType;
                      return (
                        <tr key={rec.id}>
                          <td className="py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                                <FileText className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="font-bold text-slate-100">{filename}</div>
                                <div className="text-[10px] text-slate-400">
                                  {meta.skills?.length ? `${meta.skills.length} skills extracted` : "Ingested"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded-full bg-violet-600/20 text-violet-300 text-[10px] font-bold border border-violet-500/30">
                              {evidenceCategory(rec.sourceType)}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className={`font-bold text-[10px] ${
                              rec.status === "COMPLETED"
                                ? "text-emerald-400"
                                : rec.status === "PROCESSING"
                                ? "text-amber-400 animate-pulse"
                                : rec.status === "FAILED"
                                ? "text-rose-400"
                                : "text-slate-400"
                            }`}>
                              {rec.status === "COMPLETED" ? "✓ " : rec.status === "PROCESSING" ? "⟳ " : rec.status === "FAILED" ? "✕ " : "• "}
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-3 text-right text-slate-400" suppressHydrationWarning>
                            {new Date(rec.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </td>

                        </tr>
                      );
                    })
                  ) : showSampleData ? (
                    <tr>
                      <td className="py-3 font-bold text-slate-200">Alex_Mercer_Resume.pdf (Sample)</td>
                      <td className="py-3"><span className="px-2 py-0.5 rounded-full bg-violet-600/20 text-violet-300 text-[10px] font-bold">Resume</span></td>
                      <td className="py-3 text-emerald-400 font-bold">✓ COMPLETED</td>
                      <td className="py-3 text-right text-slate-400">Demo</td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500 text-xs italic">
                        No uploaded evidence files found. Upload your PDF resume to contribute to this capability score.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <Link
              href="/evidence"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <span>Upload evidence in Evidence Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: HOW THIS SCORE IS CALCULATED (3-Layer Model) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-4">
              <span>HOW HIGGS AI COMPUTES THIS SCORE</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-[#0e142a] rounded-xl border border-[#1e2648] space-y-1">
                <div className="font-bold text-violet-300 flex items-center gap-1.5">
                  <span>Layer 1: Evidence Extraction</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Runs PDF OCR (Tesseract + PDF2Image) &amp; Zero-Shot/Heuristic NER to identify skill nodes and confidence ratings.
                </p>
              </div>

              <div className="p-3 bg-[#0e142a] rounded-xl border border-[#1e2648] space-y-1">
                <div className="font-bold text-indigo-300 flex items-center gap-1.5">
                  <span>Layer 2: GNN &amp; Knowledge Graph</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Links skills to Neo4j graph nodes &amp; recomputes Graph Neural Network scores across 7 core competency dimensions.
                </p>
              </div>

              <div className="p-3 bg-[#0e142a] rounded-xl border border-[#1e2648] space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <span>Layer 3: AI Narration</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Gemini LLM receives pre-computed JSON metrics and narrates the result without altering numerical scores.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1b2345] mt-2">
            <Link href="/genome" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <span>View Full Genome Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
