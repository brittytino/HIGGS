"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Share2,
  Info,
  CheckCircle2,
  Calendar,
  Mail,
  MapPin,
  GraduationCap,
  Briefcase,
  Code2,
  Lightbulb,
  MessageSquare,
  BookOpen,
  TrendingUp,
  Settings,
  Cloud,
  Trophy,
  Users,
  Folder,
  Boxes,
  Sparkles,
  Target,
  Check,
} from "lucide-react";

import { RadarOverview } from "@/components/dashboard/radar-overview";

export function ReportViewer({
  reportId = "HIG-2024-05-20-1456",
  autoPrint = false,
}: {
  reportId?: string;
  autoPrint?: boolean;
}) {
  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-slate-100">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div>
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Reports</span>
          </Link>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              Complete Capability Report
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-violet-600/20 text-violet-300 text-xs font-bold border border-violet-500/30">
              Comprehensive
            </span>
          </div>

          <p className="text-sm text-slate-400 mt-1">
            Comprehensive analysis of your capability genome across all dimensions.
          </p>
        </div>

        {/* Right Header Toolbar Controls */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <div className="flex items-center gap-1 text-xs text-slate-400 font-mono mr-2">
            <span>Report ID:</span>
            <span className="text-slate-200 font-bold">{reportId}</span>
            <Info className="w-3.5 h-3.5 text-slate-500" />
          </div>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>

          <button
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
                alert("Report link copied to clipboard!");
              }
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(99,102,241,0.35)] transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Report</span>
          </button>
        </div>
      </div>

      {/* ── User & Score Summary Banner ────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col lg:flex-row items-center justify-between gap-6">
        {/* User Details */}
        <div className="flex items-center gap-5 w-full lg:w-auto">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-3xl font-extrabold shadow-[0_0_20px_rgba(139,92,246,0.3)] flex-shrink-0">
            A
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">Arjun Mehta</h2>
              <span className="px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-300 text-[10px] font-bold border border-blue-500/30">
                Student
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
              <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-500" /> arjunmehta21@gmail.com</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-500" /> Bengaluru, Karnataka, India</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
              <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3 text-slate-500" /> B.Tech in Computer Science</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3 text-slate-500" /> Lead Frontend Engineer (Aspiring)</span>
            </div>
          </div>
        </div>

        {/* Center Donut Score */}
        <div className="flex items-center gap-4 px-6 border-x border-[#1b2345]/80 my-2 lg:my-0 flex-shrink-0">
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
            <div className="absolute text-center">
              <span className="text-xl font-extrabold text-white leading-none block">81%</span>
              <span className="text-[8px] text-slate-400 uppercase font-semibold">Overall Match</span>
            </div>
          </div>
        </div>

        {/* Right Match Description & Metadata */}
        <div className="space-y-2 text-xs w-full lg:w-72 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-emerald-400">Good Match</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            You demonstrate strong potential across most capability areas. Focus on the improvement areas to reach an excellent match.
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-1">
            <div>
              <div className="flex items-center gap-1 text-slate-500"><Calendar className="w-3 h-3" /> Date Generated</div>
              <div className="font-semibold text-slate-200 mt-0.5">May 20, 2024</div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-slate-500"><Calendar className="w-3 h-3" /> Assessment Period</div>
              <div className="font-semibold text-slate-200 mt-0.5">Apr 20 – May 20, 2024</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 1: Radar Chart & Breakdown Grid (2 Columns) ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Capability Genome Overview Radar Chart (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-2">
              Capability Genome Overview
            </h3>
            <RadarOverview />
          </div>
        </div>

        {/* Capability Breakdown List (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-4">
              Capability Breakdown
            </h3>

            <div className="space-y-3.5">
              {/* Item 1 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-semibold text-slate-200">Technical</span>
                  </div>
                  <span className="font-bold text-emerald-400">88/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[88%]" />
                </div>
              </div>

              {/* Item 2 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-semibold text-slate-200">Problem Solving</span>
                  </div>
                  <span className="font-bold text-emerald-400">92/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[92%]" />
                </div>
              </div>

              {/* Item 3 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-semibold text-slate-200">Communication</span>
                  </div>
                  <span className="font-bold text-emerald-400">80/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[80%]" />
                </div>
              </div>

              {/* Item 4 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold text-slate-200">Learning Agility</span>
                  </div>
                  <span className="font-bold text-emerald-400">78/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[78%]" />
                </div>
              </div>

              {/* Item 5 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-semibold text-slate-200">Business Thinking</span>
                  </div>
                  <span className="font-bold text-emerald-400">72/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 w-[72%]" />
                </div>
              </div>

              {/* Item 6 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold text-slate-200">Systems Thinking</span>
                  </div>
                  <span className="font-bold text-emerald-400">82/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 w-[82%]" />
                </div>
              </div>

              {/* Item 7 */}
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-3.5 h-3.5 text-violet-400" />
                    <span className="font-semibold text-slate-200">Adaptability</span>
                  </div>
                  <span className="font-bold text-emerald-400">75/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[75%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 2: 5 Metric Cards Across ───────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Trophy className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Percentile Rank</div>
          <div className="text-xl font-extrabold text-white tracking-tight">Top 18%</div>
          <div className="text-[10px] text-slate-500">vs all candidates</div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Users className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Candidates Compared</div>
          <div className="text-xl font-extrabold text-white tracking-tight">12,542</div>
          <div className="text-[10px] text-slate-500">in this role</div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2">
            <Folder className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Evidence Sources</div>
          <div className="text-xl font-extrabold text-white tracking-tight">24</div>
          <div className="text-[10px] text-slate-500">across 6 sources</div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Boxes className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Simulations Completed</div>
          <div className="text-xl font-extrabold text-white tracking-tight">6</div>
          <div className="text-[10px] text-slate-500">hands-on simulations</div>
        </div>

        {/* Metric 5 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Skills Identified</div>
          <div className="text-xl font-extrabold text-white tracking-tight">48</div>
          <div className="text-[10px] text-slate-500">technical + soft skills</div>
        </div>
      </div>

      {/* ── Row 3: Strengths, Improvement Areas, Recommended For You (3 Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Strengths Card (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Strengths</span>
          </div>

          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Excellent problem solving skills with strong analytical approach</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Strong technical fundamentals in JavaScript, React and System Design</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Good systems thinking and ability to break down complex problems</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>Consistent performer in hands-on simulations and real-world projects</span>
            </div>
          </div>
        </div>

        {/* Improvement Areas Card (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400 uppercase tracking-wider">
            <Target className="w-4 h-4 text-amber-400" />
            <span>Improvement Areas</span>
          </div>

          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                <Target className="w-2.5 h-2.5" />
              </div>
              <span>Deepen knowledge in advanced algorithms and data structures</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                <Target className="w-2.5 h-2.5" />
              </div>
              <span>Improve business acumen and product thinking</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                <Target className="w-2.5 h-2.5" />
              </div>
              <span>Enhance communication in presenting technical ideas</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                <Target className="w-2.5 h-2.5" />
              </div>
              <span>Work on adaptability in ambiguous situations</span>
            </div>
          </div>
        </div>

        {/* Recommended For You Card (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-violet-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Recommended For You</span>
          </div>

          <div className="space-y-2 text-xs">
            {/* Rec 1 */}
            <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-200">Advanced JavaScript Concepts</div>
                  <div className="text-[10px] text-slate-400">Course • 4.5 hrs</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[9px] font-bold">
                High Impact
              </span>
            </div>

            {/* Rec 2 */}
            <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-200">System Design Interview Guide</div>
                  <div className="text-[10px] text-slate-400">Course • 6.0 hrs</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[9px] font-bold">
                High Impact
              </span>
            </div>

            {/* Rec 3 */}
            <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-200">Product Thinking Masterclass</div>
                  <div className="text-[10px] text-slate-400">Course • 3.5 hrs</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold">
                Medium Impact
              </span>
            </div>

            {/* Rec 4 */}
            <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-200">Effective Technical Communication</div>
                  <div className="text-[10px] text-slate-400">Course • 2.0 hrs</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[9px] font-bold">
                Low Impact
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 4: Score Trend & Domain Performance (2 Cards) ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Score Trend (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Score Trend
              </h3>
              <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-[#8b5cf6] inline-block" />
                  <span>Your Score</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 border-t border-dashed border-slate-400 inline-block" />
                  <span>Industry Benchmark</span>
                </div>
              </div>
            </div>

            {/* Score Trend Area Line Graph */}
            <div className="relative h-44 w-full my-2">
              <svg viewBox="0 0 320 120" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="score-trend-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Y Grid */}
                <line x1="0" y1="20" x2="320" y2="20" stroke="rgba(99,102,241,0.1)" strokeDasharray="3,3" />
                <text x="-5" y="23" fill="#64748b" fontSize="8" textAnchor="end">100</text>

                <line x1="0" y1="55" x2="320" y2="55" stroke="rgba(99,102,241,0.1)" strokeDasharray="3,3" />
                <text x="-5" y="58" fill="#64748b" fontSize="8" textAnchor="end">75</text>

                <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(99,102,241,0.1)" strokeDasharray="3,3" />
                <text x="-5" y="93" fill="#64748b" fontSize="8" textAnchor="end">50</text>

                <line x1="0" y1="115" x2="320" y2="115" stroke="rgba(99,102,241,0.1)" strokeDasharray="3,3" />
                <text x="-5" y="118" fill="#64748b" fontSize="8" textAnchor="end">0</text>

                {/* Benchmark Path */}
                <path d="M 20 70 L 95 68 L 170 65 L 245 62 L 305 60" fill="none" stroke="rgba(148,163,184,0.4)" strokeWidth="1.5" strokeDasharray="3,3" />

                {/* User Score Area & Path */}
                <polygon points="20,115 20,72 95,64 170,55 245,46 305,32 305,115" fill="url(#score-trend-fill)" />
                <path d="M 20 72 L 95 64 L 170 55 L 245 46 L 305 32" fill="none" stroke="#8b5cf6" strokeWidth="2.5" />

                <circle cx="20" cy="72" r="3.5" fill="#8b5cf6" />
                <text x="20" y="62" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">62%</text>

                <circle cx="95" cy="64" r="3.5" fill="#8b5cf6" />
                <text x="95" y="54" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">66%</text>

                <circle cx="170" cy="55" r="3.5" fill="#8b5cf6" />
                <text x="170" y="45" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">70%</text>

                <circle cx="245" cy="46" r="3.5" fill="#8b5cf6" />
                <text x="245" y="36" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">74%</text>

                <circle cx="305" cy="32" r="5" fill="#c084fc" className="animate-pulse" />
                <text x="305" y="22" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">81%</text>

                {/* X Axis */}
                <text x="20" y="130" fill="#64748b" fontSize="9" textAnchor="middle">Jan 24</text>
                <text x="95" y="130" fill="#64748b" fontSize="9" textAnchor="middle">Feb 24</text>
                <text x="170" y="130" fill="#64748b" fontSize="9" textAnchor="middle">Mar 24</text>
                <text x="245" y="130" fill="#64748b" fontSize="9" textAnchor="middle">Apr 24</text>
                <text x="305" y="130" fill="#64748b" fontSize="9" textAnchor="middle">May 24</text>
              </svg>
            </div>
          </div>
        </div>

        {/* Domain Performance Donut Chart (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider mb-4">
              Domain Performance
            </h3>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-2">
              {/* Donut Chart */}
              <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path stroke="#10b981" strokeDasharray="45, 100" strokeWidth="4" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path stroke="#3b82f6" strokeDasharray="35, 100" strokeDashoffset="-45" strokeWidth="4" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path stroke="#f59e0b" strokeDasharray="15, 100" strokeDashoffset="-80" strokeWidth="4" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path stroke="#ef4444" strokeDasharray="5, 100" strokeDashoffset="-95" strokeWidth="4" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute text-center">
                  <span className="text-[10px] font-bold text-slate-400 block leading-tight">Performance</span>
                  <span className="text-[10px] font-bold text-slate-400 block leading-tight">Distribution</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="space-y-2 text-xs w-full">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                    <span className="text-slate-300">Excellent (80-100)</span>
                  </div>
                  <span className="font-bold text-white">45%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
                    <span className="text-slate-300">Good (60-79)</span>
                  </div>
                  <span className="font-bold text-white">35%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                    <span className="text-slate-300">Average (40-59)</span>
                  </div>
                  <span className="font-bold text-white">15%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                    <span className="text-slate-300">Needs Improvement (0-39)</span>
                  </div>
                  <span className="font-bold text-white">5%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 5: Insights Summary & Next Steps Cards ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Insights Summary Card (8 cols) */}
        <div className="lg:col-span-8 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              Insights Summary
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Arjun shows strong technical capabilities and problem solving skills that align well with the Lead Frontend Engineer role. With focused improvement in advanced algorithms, business thinking and communication, he can excel in senior-level engineering roles.
            </p>
          </div>
        </div>

        {/* Next Steps Card (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-2">
          <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
            Next Steps
          </h3>
          <div className="space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-indigo-400" />
              <span>Follow recommended learning path</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-indigo-400" />
              <span>Complete 2 more simulations</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-indigo-400" />
              <span>Re-assess in 30 days</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Page Footer ───────────────────────────────────────────────────── */}
      <footer className="pt-6 border-t border-[#1b2345] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>© 2024 Higgs.Ai. All rights reserved.</div>
        <div>Empowering Intelligence. Transforming Careers.</div>
      </footer>
    </div>
  );
}
