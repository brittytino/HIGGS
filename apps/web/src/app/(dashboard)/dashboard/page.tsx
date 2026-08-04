import { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import {
  Brain,
  ShieldCheck,
  Briefcase,
  Rocket,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Code,
  UploadCloud,
  BarChart2,
  Sparkles,
  FileText,
  Github,
  Award,
  CheckCircle2,
  Bell,
  MessageCircle,
  ChevronDown,
  Calendar,
  Zap,
} from "lucide-react";

import { Sparkline } from "@/components/dashboard/sparkline";
import { RadarOverview } from "@/components/dashboard/radar-overview";
import { EvidenceDonut } from "@/components/dashboard/evidence-donut";

export const metadata: Metadata = {
  title: "Intelligence Dashboard | HIGGS.AI",
};

export default async function DashboardPage() {
  const session = await auth();
  const userName = session?.user?.name || "Arjun";

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Top Header Bar ────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Good morning, {userName}!
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Here&apos;s your intelligence overview for today.
          </p>
        </div>

        {/* Right Header Toolbar */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* Notifications Bell */}
          <button className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-indigo-500/30 transition-all relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
          </button>

          {/* Messages Bubble */}
          <button className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-indigo-500/30 transition-all">
            <MessageCircle className="w-4 h-4" />
          </button>

          {/* User Profile Avatar Dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-200 text-xs font-semibold cursor-pointer hover:border-indigo-500/30 transition-all">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[11px] font-bold">
              {userName[0]}
            </div>
            <span>{userName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* Date Selector Filter */}
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 text-xs font-semibold hover:border-indigo-500/30 transition-all">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>This Week</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* ── Top Stats Grid (4 Cards Across) ────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: HIGGS SCORE™ */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              HIGGS SCORE™
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Brain className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-3 my-1">
            <span className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">842</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              Industry Ready
            </span>
          </div>

          <div className="flex items-end justify-between mt-3 pt-2">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
              Top 12% of talent <span className="text-sm">↑</span>
            </span>
            <Sparkline color="#8b5cf6" height={34} width={100} />
          </div>
        </div>

        {/* Card 2: GENOME CONFIDENCE */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              GENOME CONFIDENCE
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-center gap-4 my-1">
            {/* SVG Ring Progress */}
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
            </div>
            <div>
              <div className="text-2xl font-extrabold text-white leading-none">96%</div>
              <div className="text-xs font-bold text-emerald-400 mt-1">Very High</div>
            </div>
          </div>

          <div className="text-xs text-slate-400 mt-3 pt-2">
            Based on 28 evidence sources
          </div>
        </div>

        {/* Card 3: INDUSTRY MATCH */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              INDUSTRY MATCH
            </span>
            <div className="w-8 h-8 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="text-3xl lg:text-4xl font-extrabold text-cyan-400 tracking-tight">81%</div>
            <div className="text-xs font-bold text-cyan-300 mt-1">Good Match</div>
          </div>

          <div className="text-xs text-slate-400 mt-3 pt-2">
            vs. Lead Frontend Engineer
          </div>
        </div>

        {/* Card 4: GROWTH VELOCITY */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              GROWTH VELOCITY
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Rocket className="w-4 h-4" />
            </div>
          </div>

          <div className="my-1">
            <div className="text-3xl lg:text-4xl font-extrabold text-violet-400 tracking-tight">+18 pts</div>
            <div className="text-xs font-bold text-slate-400 mt-1">This Week</div>
          </div>

          <div className="flex items-end justify-between mt-3 pt-2">
            <span className="text-xs text-slate-400">vs. last week</span>
            <Sparkline color="#a855f7" height={34} width={100} />
          </div>
        </div>
      </div>

      {/* ── Middle Grid Section (3 Major Cards) ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Capability Genome Overview (7-Axis Radar Chart Card - Spans 5 columns) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">
                CAPABILITY GENOME OVERVIEW
              </h3>
              <Link
                href="/genome"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View Full Genome</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Your dynamic capability model across 7 dimensions.
            </p>
          </div>

          {/* 7-Axis Neon SVG Radar Chart */}
          <RadarOverview />
        </div>

        {/* AI Insights Card (Spans 4 columns) */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">
                AI INSIGHTS
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30 uppercase">
                New
              </span>
            </div>

            <div className="space-y-3.5">
              {/* Insight 1 */}
              <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100">Strong technical execution!</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Your execution and problem solving skills are in the top 15% compared to industry standards.
                  </p>
                </div>
              </div>

              {/* Insight 2 */}
              <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100">Communication opportunity</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Improving communication clarity can increase your overall match score by ~8%.
                  </p>
                </div>
              </div>

              {/* Insight 3 */}
              <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
                  <Code className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100">Keep building projects</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Your project diversity is good. Adding 2 more real-world projects will strengthen your portfolio.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1b2345] mt-4">
            <Link
              href="/recommendations"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <span>View all insights</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Quick Actions Card (Spans 3 columns) */}
        <div className="lg:col-span-3 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase mb-4">
              QUICK ACTIONS
            </h3>

            <div className="space-y-3">
              {/* Action 1 */}
              <Link
                href="/evidence"
                className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/40 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Upload New Evidence
                    </div>
                    <div className="text-[10px] text-slate-400">Add resume, certificates, projects</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-violet-400 transition-colors" />
              </Link>

              {/* Action 2 */}
              <Link
                href="/benchmark"
                className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-emerald-500/40 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Compare Benchmark
                    </div>
                    <div className="text-[10px] text-slate-400">See how you stack up</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </Link>

              {/* Action 3 */}
              <Link
                href="/recommendations"
                className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-amber-500/40 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      AI Recommendations
                    </div>
                    <div className="text-[10px] text-slate-400">Get personalized next steps</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
              </Link>

              {/* Action 4 */}
              <Link
                href="/reports"
                className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-blue-500/40 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">
                      Generate Report
                    </div>
                    <div className="text-[10px] text-slate-400">Download your capability report</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 transition-colors" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Grid Section (3 Equal Cards Across) ───────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: RECENT ACTIVITY */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase mb-4">
              RECENT ACTIVITY
            </h3>

            <div className="space-y-3.5">
              {/* Activity 1 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <Github className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">GitHub repository synced</div>
                    <div className="text-[11px] text-slate-400 font-mono">awesome-portfolio updated</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] text-slate-400">2 hours ago</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>

              {/* Activity 2 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Resume uploaded</div>
                    <div className="text-[11px] text-slate-400 font-mono">resume_arjun.pdf processed</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] text-slate-400">1 day ago</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>

              {/* Activity 3 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 flex-shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Certificate added</div>
                    <div className="text-[11px] text-slate-400 font-mono">AWS Solutions Architect.pdf</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] text-slate-400">2 days ago</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>

              {/* Activity 4 */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0">
                    <Code className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Frontend Simulation completed</div>
                    <div className="text-[11px] text-slate-400 font-mono">Score: 84/100</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] text-slate-400">3 days ago</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1b2345] mt-4">
            <Link
              href="/evidence"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <span>View all activity</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: EVIDENCE SUMMARY */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">
                EVIDENCE SUMMARY
              </h3>
              <Link
                href="/evidence"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Evidence SVG Donut Chart */}
            <EvidenceDonut />
          </div>

          {/* Bottom Bar: Auto Sync status */}
          <div className="pt-3 border-t border-[#1b2345] mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Last Updated: Today, 08:30 AM</span>
            <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Auto-sync is ON</span>
            </div>
          </div>
        </div>

        {/* Card 3: YOUR TOP SKILLS */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">
                YOUR TOP SKILLS
              </h3>
              <Link
                href="/genome"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 5 Skills Progress Bars */}
            <div className="space-y-3.5">
              {/* Skill 1 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">React.js</span>
                  <span className="text-[11px] font-semibold text-slate-400">Expert</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[95%]" />
                </div>
              </div>

              {/* Skill 2 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">JavaScript</span>
                  <span className="text-[11px] font-semibold text-slate-400">Expert</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[90%]" />
                </div>
              </div>

              {/* Skill 3 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">TypeScript</span>
                  <span className="text-[11px] font-semibold text-slate-400">Advanced</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[85%]" />
                </div>
              </div>

              {/* Skill 4 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">Node.js</span>
                  <span className="text-[11px] font-semibold text-slate-400">Advanced</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[80%]" />
                </div>
              </div>

              {/* Skill 5 */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">Problem Solving</span>
                  <span className="text-[11px] font-semibold text-slate-400">Advanced</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 w-[88%]" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-3 border-t border-[#1b2345] mt-3 flex items-center gap-2 text-[11px] text-slate-400">
            <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span>Skills are derived from your verified evidence</span>
          </div>
        </div>
      </div>
    </div>
  );
}
