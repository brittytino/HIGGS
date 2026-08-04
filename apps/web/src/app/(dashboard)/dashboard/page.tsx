import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
  PlayCircle,
} from "lucide-react";

import { Sparkline } from "@/components/dashboard/sparkline";
import { RadarOverview } from "@/components/dashboard/radar-overview";
import { EvidenceDonut } from "@/components/dashboard/evidence-donut";
import {
  getGenome,
  getEvidenceSummary,
  getAuditLog,
  competencyDisplayName,
  computeHiggsScore,
  confidenceLabel,
  evidenceCategory,
  type GenomeData,
  type AuditEvent,
  type EvidenceSummary,
} from "@/lib/api";

export const metadata: Metadata = {
  title: "Intelligence Dashboard | HIGGS.AI",
};

// ── Audit event to icon + color mapping ──────────────────────────────────────
const EVENT_ICON: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  GITHUB_CONNECTED: { icon: Github, color: "emerald", label: "GitHub repository synced" },
  EVIDENCE_UPLOADED: { icon: FileText, color: "amber", label: "Evidence uploaded" },
  EVIDENCE_PROCESSED: { icon: CheckCircle2, color: "violet", label: "Evidence processed" },
  SIMULATION_COMPLETED: { icon: Code, color: "violet", label: "Simulation completed" },
  GENOME_RECOMPUTED: { icon: Brain, color: "indigo", label: "Genome recomputed" },
  MODE_SWITCHED: { icon: Briefcase, color: "blue", label: "Mode changed" },
  CERTIFICATE_ADDED: { icon: Award, color: "orange", label: "Certificate added" },
};

// ── Evidence donut breakdown from summary ────────────────────────────────────
function buildDonutData(summary: EvidenceSummary | null) {
  if (!summary?.byType?.length) return undefined;
  const colors = ["#8b5cf6", "#3b82f6", "#06b6d4", "#f59e0b", "#ec4899", "#10b981"];
  return summary.byType.map((t, i) => ({
    label: evidenceCategory(t.type),
    count: t.count,
    color: colors[i % colors.length],
  }));
}

// ── Get Started Empty State ──────────────────────────────────────────────────
function GetStartedState({ userName }: { userName: string }) {
  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      <div>
        <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
          Welcome to HIGGS, {userName}! 👋
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Let&apos;s build your Capability Genome. Start by adding your first evidence.
        </p>
      </div>

      {/* Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            step: "01",
            icon: UploadCloud,
            title: "Upload Evidence",
            desc: "Add your resume, certificates, GitHub repos, or project documents.",
            href: "/evidence",
            cta: "Go to Evidence Center",
            color: "violet",
          },
          {
            step: "02",
            icon: Brain,
            title: "Build Your Genome",
            desc: "Our AI analyses your evidence and maps it to 7 competency dimensions.",
            href: "/genome",
            cta: "Preview Genome",
            color: "indigo",
          },
          {
            step: "03",
            icon: BarChart2,
            title: "Compare & Benchmark",
            desc: "See how you match against industry roles and find your skill gaps.",
            href: "/benchmark",
            cta: "Run Benchmark",
            color: "cyan",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.step}
              className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] hover:border-indigo-500/30 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 tracking-widest uppercase">
                    Step {card.step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mb-1">{card.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
              <Link
                href={card.href}
                className="flex items-center justify-center gap-2 py-2 rounded-xl bg-violet-600/20 border border-violet-500/30 hover:bg-violet-600/40 text-violet-300 hover:text-white text-xs font-semibold transition-all"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                {card.cta}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-100">Pro tip</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Connecting your GitHub account is the fastest way to populate your Genome.
            Go to <Link href="/settings" className="text-violet-400 hover:underline">Settings → Integrations</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default async function DashboardPage() {
  const session = await auth();
  const token = (session as any)?.accessToken as string;
  if (!session?.user || !token) redirect("/sign-in");
  const userName = session.user.name || "there";

  // Parallel data fetch
  const [genome, summary, auditLog] = await Promise.all([
    getGenome(token),
    getEvidenceSummary(token),
    getAuditLog(token),
  ]);

  // No evidence yet → Get Started onboarding
  if (!genome || genome.evidenceCount === 0) {
    return <GetStartedState userName={userName} />;
  }

  // ── Derived values ──────────────────────────────────────────────────────────
  const higgsScore = computeHiggsScore(genome.competencies);
  const confPct = Math.round(genome.overallConfidence * 100);
  const confText = confidenceLabel(genome.overallConfidence);

  // Top 5 competencies for skill bars
  const topSkills = [...genome.competencies]
    .sort((a, b) => b.gnnScore - a.gnnScore)
    .slice(0, 5);

  // Radar dimensions from real genome
  const radarDimensions = genome.competencies.map((c) => ({
    label: competencyDisplayName(c.competencyName),
    score: c.gnnScore,
    benchmark: 75, // Industry benchmark default (will be dynamic once Benchmark endpoint enriches this)
  }));

  // Evidence donut breakdown
  const donutData = buildDonutData(summary);

  // Recent activity from audit log
  const recentActivity = auditLog.slice(0, 4);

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

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-indigo-500/30 transition-all relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
          </button>
          <button className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-indigo-500/30 transition-all">
            <MessageCircle className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-200 text-xs font-semibold cursor-pointer hover:border-indigo-500/30 transition-all">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-[11px] font-bold">
              {userName[0]}
            </div>
            <span>{userName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 text-xs font-semibold hover:border-indigo-500/30 transition-all">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>This Week</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* ── Top Stats Grid (4 Cards) ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* HIGGS SCORE™ */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">HIGGS SCORE™</span>
            <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Brain className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-3 my-1">
            <span className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">{higgsScore}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              {higgsScore >= 800 ? "Industry Ready" : higgsScore >= 700 ? "Developing" : "Getting Started"}
            </span>
          </div>
          <div className="flex items-end justify-between mt-3 pt-2">
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
              {genome.completedEvidenceCount} sources verified <span className="text-sm">✓</span>
            </span>
            <Sparkline color="#8b5cf6" height={34} width={100} />
          </div>
        </div>

        {/* GENOME CONFIDENCE */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">GENOME CONFIDENCE</span>
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-4 my-1">
            <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-800" strokeWidth="3.5" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-blue-500"
                  strokeDasharray={`${confPct}, 100`}
                  strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-white leading-none">{confPct}%</div>
              <div className="text-xs font-bold text-emerald-400 mt-1">{confText}</div>
            </div>
          </div>
          <div className="text-xs text-slate-400 mt-3 pt-2">
            Based on {genome.evidenceCount} evidence source{genome.evidenceCount !== 1 ? "s" : ""}
          </div>
        </div>

        {/* INDUSTRY MATCH */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">INDUSTRY MATCH</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="my-1">
            <div className="text-3xl lg:text-4xl font-extrabold text-cyan-400 tracking-tight">
              {genome.competencies.length > 0
                ? `${Math.round(genome.competencies.reduce((s, c) => s + c.gnnScore, 0) / genome.competencies.length)}%`
                : "—"}
            </div>
            <div className="text-xs font-bold text-cyan-300 mt-1">Average Match</div>
          </div>
          <div className="text-xs text-slate-400 mt-3 pt-2">
            <Link href="/benchmark" className="text-violet-400 hover:underline">Run a role comparison →</Link>
          </div>
        </div>

        {/* GENOME VERSION */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/30 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">GENOME VERSION</span>
            <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Rocket className="w-4 h-4" />
            </div>
          </div>
          <div className="my-1">
            <div className="text-3xl lg:text-4xl font-extrabold text-violet-400 tracking-tight">v{genome.version}</div>
            <div className="text-xs font-bold text-slate-400 mt-1">
              {new Date(genome.computedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </div>
          </div>
          <div className="flex items-end justify-between mt-3 pt-2">
            <span className="text-xs text-slate-400">{genome.competencies.length} competencies mapped</span>
            <Sparkline color="#a855f7" height={34} width={100} />
          </div>
        </div>
      </div>

      {/* ── Middle Grid Section ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">
                CAPABILITY GENOME OVERVIEW
              </h3>
              <Link href="/genome" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                <span>View Full Genome</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Your dynamic capability model across {radarDimensions.length} dimensions.
            </p>
          </div>
          <RadarOverview dimensions={radarDimensions} />
        </div>

        {/* AI Insights (4 cols) — static for now, driven by top/bottom competency */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">AI INSIGHTS</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30 uppercase">New</span>
            </div>
            <div className="space-y-3.5">
              {/* Top competency insight */}
              {topSkills[0] && (
                <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-100">Strong {competencyDisplayName(topSkills[0].competencyName)}!</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Your top dimension scores {topSkills[0].gnnScore}/100 — placing you above average industry benchmarks.
                    </p>
                  </div>
                </div>
              )}
              {/* Lowest competency insight */}
              {topSkills[topSkills.length - 1] && topSkills.length > 1 && (
                <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-100">
                      {competencyDisplayName(topSkills[topSkills.length - 1].competencyName)} opportunity
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Improving this dimension can increase your overall genome score significantly.
                    </p>
                  </div>
                </div>
              )}
              {/* Evidence insight */}
              <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
                  <Code className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100">Keep building evidence</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    You have {genome.completedEvidenceCount} verified sources. Adding more increases confidence and score accuracy.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-[#1b2345] mt-4">
            <Link href="/recommendations" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <span>View all insights</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase mb-4">QUICK ACTIONS</h3>
            <div className="space-y-3">
              {[
                { href: "/evidence", icon: UploadCloud, label: "Upload New Evidence", sub: "Add resume, certificates, projects", color: "violet" },
                { href: "/benchmark", icon: BarChart2, label: "Compare Benchmark", sub: "See how you stack up", color: "emerald" },
                { href: "/recommendations", icon: Sparkles, label: "AI Recommendations", sub: "Get personalized next steps", color: "amber" },
                { href: "/reports", icon: FileText, label: "Generate Report", sub: "Download your capability report", color: "blue" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href}
                    className={`p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-${action.color}-500/40 flex items-center justify-between group transition-all`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg bg-${action.color}-600/20 border border-${action.color}-500/30 flex items-center justify-center text-${action.color}-400`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">{action.label}</div>
                        <div className="text-[10px] text-slate-400">{action.sub}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-violet-400 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Grid Section ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent Activity from audit log */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase mb-4">RECENT ACTIVITY</h3>
            <div className="space-y-3.5">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-slate-400">No recent activity yet.</p>
              ) : (
                recentActivity.map((event: AuditEvent) => {
                  const info = EVENT_ICON[event.action] ?? { icon: Bell, color: "violet", label: event.action };
                  const Icon = info.icon;
                  const meta = event.metadata as Record<string, string> | undefined;
                  return (
                    <div key={event.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <div className={`w-7 h-7 rounded-lg bg-${info.color}-500/15 border border-${info.color}-500/30 flex items-center justify-center text-${info.color}-400 flex-shrink-0`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-200">{info.label}</div>
                          <div className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                            {meta?.filename ?? meta?.name ?? meta?.username ?? event.action}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[11px] text-slate-400">
                          {new Date(event.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="pt-4 border-t border-[#1b2345] mt-4">
            <Link href="/evidence" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              <span>View all activity</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Evidence Summary Donut */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">EVIDENCE SUMMARY</h3>
              <Link href="/evidence" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <EvidenceDonut data={donutData} />
          </div>
          <div className="pt-3 border-t border-[#1b2345] mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {summary
                ? `${summary.completedEvidence} processed · ${summary.failedEvidence} failed`
                : "No evidence yet"}
            </span>
            <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Auto-sync is ON</span>
            </div>
          </div>
        </div>

        {/* Top Skills from real genome */}
        <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 tracking-wider uppercase">YOUR TOP SKILLS</h3>
              <Link href="/genome" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-3.5">
              {topSkills.map((skill) => (
                <div key={skill.competencyName}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-200">{competencyDisplayName(skill.competencyName)}</span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {skill.gnnScore >= 90 ? "Expert" : skill.gnnScore >= 75 ? "Advanced" : skill.gnnScore >= 55 ? "Intermediate" : "Beginner"}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                      style={{ width: `${skill.gnnScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-[#1b2345] mt-3 flex items-center gap-2 text-[11px] text-slate-400">
            <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span>Skills are derived from your verified evidence</span>
          </div>
        </div>
      </div>
    </div>
  );
}
