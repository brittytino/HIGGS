"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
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
} from "lucide-react";

type ActionFilter = "all" | "high" | "medium" | "quick";

interface ActionCardItem {
  id: string;
  title: string;
  desc: string;
  impact: "high" | "medium" | "quick";
  impactBadge: string;
  impactColor: string;
  resources: number;
  skills: string;
  gain: string;
  time: string;
  icon: any;
  boxColor: string;
}

const ACTION_CARDS: ActionCardItem[] = [
  {
    id: "act-1",
    title: "Master System Design Fundamentals",
    desc: "Learn scalable system design concepts and architectural patterns.",
    impact: "high",
    impactBadge: "High Impact",
    impactColor: "rose",
    resources: 12,
    skills: "System Design, Scalability, Architecture",
    gain: "+6-8%",
    time: "3-4 weeks",
    icon: Trophy,
    boxColor: "violet",
  },
  {
    id: "act-2",
    title: "Strengthen Advanced Algorithms",
    desc: "Deepen your knowledge of advanced algorithms and data structures.",
    impact: "high",
    impactBadge: "High Impact",
    impactColor: "rose",
    resources: 15,
    skills: "Algorithms, Problem Solving, Optimization",
    gain: "+5-7%",
    time: "4-6 weeks",
    icon: Code2,
    boxColor: "emerald",
  },
  {
    id: "act-3",
    title: "Explore Cloud & DevOps",
    desc: "Gain hands-on experience with cloud infrastructure and DevOps tools.",
    impact: "medium",
    impactBadge: "Medium Impact",
    impactColor: "amber",
    resources: 10,
    skills: "AWS, Docker, CI/CD, DevOps",
    gain: "+3-5%",
    time: "2-3 weeks",
    icon: Cloud,
    boxColor: "blue",
  },
  {
    id: "act-4",
    title: "Improve Communication Skills",
    desc: "Enhance technical communication and presentation skills.",
    impact: "quick",
    impactBadge: "Quick Win",
    impactColor: "amber",
    resources: 8,
    skills: "Communication, Storytelling, Collaboration",
    gain: "+2-3%",
    time: "2 weeks",
    icon: MessageSquare,
    boxColor: "amber",
  },
];

const ROLES = [
  "Lead Frontend Engineer",
  "Full Stack Architect",
  "Senior Backend Engineer",
  "AI/ML Specialist",
];

export function RecommendationsDashboard() {
  const [filter, setFilter] = useState<ActionFilter>("all");
  const [targetRole, setTargetRole] = useState("Lead Frontend Engineer");
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [startedActions, setStartedActions] = useState<Record<string, boolean>>({});

  const filteredActions = ACTION_CARDS.filter((card) => {
    if (filter === "all") return true;
    if (filter === "high") return card.impact === "high";
    if (filter === "medium") return card.impact === "medium";
    if (filter === "quick") return card.impact === "quick";
    return true;
  });

  const toggleStartAction = (id: string) => {
    setStartedActions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100 print:p-0 print:bg-white print:text-black">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white print:text-black">
            AI Recommendations
          </h1>
          <p className="text-sm text-slate-400 mt-1 print:text-slate-600">
            Personalized actions to strengthen your capabilities and close the gap.
          </p>
        </div>

        {/* Right Toolbar Controls */}
        <div className="flex items-center gap-3 self-start lg:self-auto print:hidden">
          {/* Target Role Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRoleOpen(!isRoleOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 text-xs font-semibold text-slate-300 transition-all"
            >
              <span className="text-slate-500">Target Role</span>
              <span className="text-slate-100 font-bold">{targetRole}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#0e142a] border border-[#1e2648] shadow-2xl py-1 z-50 text-xs">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    onClick={() => {
                      setTargetRole(role);
                      setIsRoleOpen(false);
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

        </div>
      </div>

      {/* ── Top Summary Banner (3 Sections Across) ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Section 1: Overall Match Score (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center gap-5 hover:border-indigo-500/30 transition-all">
          {/* Donut Ring Meter 81% */}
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
                strokeDasharray="81, 100"
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-xl font-extrabold text-white">81%</span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-emerald-400">Good Match</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              You are aligned with <strong className="text-slate-200">{targetRole}</strong>. Focus on recommended actions.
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

        {/* Section 2: Potential Improvement (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between hover:border-indigo-500/30 transition-all">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              <span>Potential Improvement</span>
              <Info className="w-3 h-3 text-slate-500" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 tracking-tight">+18%</div>
            <div className="text-xs text-slate-400">Match score with recommended actions</div>
          </div>

          {/* Bar Chart Comparison */}
          <div className="flex items-end gap-3 h-20 pt-2 flex-shrink-0">
            <div className="flex flex-col items-center gap-1">
              <div className="w-6 bg-indigo-600/40 rounded-t-md h-12 flex items-end justify-center pb-1">
                <span className="text-[9px] font-bold text-slate-300">81%</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Current</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="w-6 bg-gradient-to-t from-violet-600 to-indigo-500 rounded-t-md h-16 flex items-end justify-center pb-1 shadow-[0_0_10px_rgba(139,92,246,0.3)]">
                <span className="text-[9px] font-bold text-white">99%</span>
              </div>
              <span className="text-[10px] text-slate-400 font-bold">Potential</span>
            </div>
          </div>
        </div>

        {/* Section 3: Priority Focus Areas (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-2">
            <span>Priority Focus Areas</span>
            <Info className="w-3 h-3 text-slate-500" />
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0e142a] border border-[#1e2648]">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-violet-400" />
                <span className="font-semibold text-slate-200">System Design</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-bold">
                High Impact
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0e142a] border border-[#1e2648]">
              <div className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-semibold text-slate-200">Advanced Algorithms</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-bold">
                High Impact
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-[#0e142a] border border-[#1e2648]">
              <div className="flex items-center gap-2">
                <Cloud className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-semibold text-slate-200">Cloud &amp; DevOps</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                Medium Impact
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recommended Actions List (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-200">Recommended Actions</h3>
                <p className="text-xs text-slate-400">
                  Smart recommendations based on your gap analysis and industry demand.
                </p>
              </div>

              {/* Action Filters */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs self-start sm:self-auto">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    filter === "all" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter("high")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    filter === "high" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  High Impact
                </button>
                <button
                  onClick={() => setFilter("medium")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    filter === "medium" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Medium Impact
                </button>
                <button
                  onClick={() => setFilter("quick")}
                  className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                    filter === "quick" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Quick Wins
                </button>
              </div>
            </div>

            {/* Action Cards List */}
            <div className="space-y-4 my-3">
              {filteredActions.map((card) => {
                const Icon = card.icon;
                const isStarted = startedActions[card.id];

                return (
                  <div
                    key={card.id}
                    className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-500/40 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-100">{card.title}</h4>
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
                        <p className="text-[11px] text-slate-400">{card.desc}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 pt-1">
                          <span>
                            Resources <strong className="text-slate-200">{card.resources}</strong>
                          </span>
                          <span>
                            Skills Improved <strong className="text-slate-200">{card.skills}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 border-[#1b2345] pt-2 sm:pt-0 flex-shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400">Impact on Match Score</div>
                        <div className="text-xs font-extrabold text-emerald-400">{card.gain}</div>
                      </div>
                      <div className="text-right text-[10px] text-slate-400">
                        Estimated Time <span className="font-semibold text-slate-300">🕒 {card.time}</span>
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
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Roadmap, AI Insight, Recommended Resources (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Your Development Roadmap Card */}
          <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Your Development Roadmap</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Phase Timeline List */}
            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#1b2345]">
              {/* Phase 1 */}
              <div className="relative space-y-0.5">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-100">Phase 1: Foundation</span>
                  <span className="text-[11px] text-slate-400">0 - 4 weeks</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Build strong fundamentals in system design and algorithms.
                </p>
              </div>

              {/* Phase 2 */}
              <div className="relative space-y-0.5">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                  <Check className="w-3 h-3" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-100">Phase 2: Core Skills</span>
                  <span className="text-[11px] text-slate-400">1 - 3 months</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Deepen technical skills and gain hands-on experience.
                </p>
              </div>

              {/* Phase 3 */}
              <div className="relative space-y-0.5">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#0b1022] border-2 border-slate-600 text-slate-400 flex items-center justify-center text-[10px]" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Phase 3: Advanced</span>
                  <span className="text-[11px] text-slate-400">3 - 6 months</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Explore advanced topics and real-world projects.
                </p>
              </div>

              {/* Phase 4 */}
              <div className="relative space-y-0.5">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#0b1022] border-2 border-slate-600 text-slate-400 flex items-center justify-center text-[10px]" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">Phase 4: Mastery</span>
                  <span className="text-[11px] text-slate-400">6+ months</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Become an expert and stay ahead of industry trends.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1b2345]">
              <Link
                href="/genome"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View Full Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* AI Insight Box */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 uppercase tracking-wider">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400/20" />
              <span>AI Insight</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              You have strong execution capability and learning adaptability. Focusing on system design and advanced algorithms will significantly boost your alignment with the {targetRole} role.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Top Strength Sub-box */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-emerald-500/30 space-y-1">
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                  <Star className="w-3 h-3 fill-emerald-400/30" />
                  <span>Top Strength</span>
                </div>
                <div className="text-xs font-bold text-slate-100">
                  Execution Capability (88/100)
                </div>
              </div>

              {/* Biggest Opportunity Sub-box */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-violet-500/30 space-y-1">
                <div className="flex items-center gap-1 text-[10px] font-bold text-violet-400">
                  <TrendingUp className="w-3 h-3" />
                  <span>Biggest Opportunity</span>
                </div>
                <div className="text-xs font-bold text-slate-100">
                  System Design (-25 pts gap)
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Resources For You */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Recommended Resources For You
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Resource 1 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 transition-all flex flex-col justify-between space-y-2">
                <span className="px-2 py-0.5 rounded-md bg-violet-600/20 text-violet-300 text-[9px] font-bold border border-violet-500/30 self-start">
                  Course
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-100 leading-snug">System Design Interview Guide</div>
                  <div className="text-[10px] text-slate-400">Educative</div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-amber-400 font-bold pt-1">
                  <span>4.8 ★</span>
                  <span className="text-slate-400 font-normal text-[14px]">+</span>
                </div>
              </div>

              {/* Resource 2 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-blue-500/40 transition-all flex flex-col justify-between space-y-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-600/20 text-blue-300 text-[9px] font-bold border border-blue-500/30 self-start">
                  Course
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-100 leading-snug">Advanced Algorithms</div>
                  <div className="text-[10px] text-slate-400">Coursera</div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-amber-400 font-bold pt-1">
                  <span>4.7 ★</span>
                  <span className="text-slate-400 font-normal text-[14px]">+</span>
                </div>
              </div>

              {/* Resource 3 */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-2">
                <span className="px-2 py-0.5 rounded-md bg-cyan-600/20 text-cyan-300 text-[9px] font-bold border border-cyan-500/30 self-start">
                  Project
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-100 leading-snug">Build a Scalable URL Shortener</div>
                  <div className="text-[10px] text-slate-400">GitHub</div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-amber-400 font-bold pt-1">
                  <span>890 ★</span>
                  <span className="text-slate-400 font-normal text-[14px]">+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
