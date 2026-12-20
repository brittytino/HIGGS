"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  MessageSquare,
  Search,
  ChevronDown,
  Download,
  MoreVertical,
  Calendar,
  Clock,
  Shield,
  Target,
  TrendingUp,
  Lightbulb,
  Briefcase,
  Code2,
  Info,
  FileCode,
  Check,
} from "lucide-react";
import { RadarOverview } from "@/components/dashboard/radar-overview";
import { GenerateReportModal } from "./generate-report-modal";

type TabType = "all" | "capability" | "benchmark" | "progress" | "custom";

interface ReportItem {
  id: string;
  title: string;
  desc: string;
  tag: string;
  type: TabType;
  date: string;
  time: string;
  icon: any;
  color: string;
}

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: "HIG-2024-05-20-1456",
    title: "Complete Capability Report",
    desc: "Comprehensive analysis of your capability genome across all dimensions.",
    tag: "Comprehensive",
    type: "capability",
    date: "May 20, 2024",
    time: "10:45 AM",
    icon: Shield,
    color: "violet",
  },
  {
    id: "HIG-2024-05-18-0912",
    title: "Lead Frontend Engineer Benchmark",
    desc: "Benchmark comparison against Lead Frontend Engineer role requirements.",
    tag: "Benchmark",
    type: "benchmark",
    date: "May 18, 2024",
    time: "02:30 PM",
    icon: Target,
    color: "blue",
  },
  {
    id: "HIG-2024-05-15-1823",
    title: "Growth Progress Report",
    desc: "Your capability growth journey and improvement trends over time.",
    tag: "Progress",
    type: "progress",
    date: "May 15, 2024",
    time: "09:15 AM",
    icon: TrendingUp,
    color: "emerald",
  },
  {
    id: "HIG-2024-05-12-1104",
    title: "AI Recommendations Report",
    desc: "Personalized recommendations and action plan for your growth.",
    tag: "Recommendations",
    type: "capability",
    date: "May 12, 2024",
    time: "04:20 PM",
    icon: Lightbulb,
    color: "amber",
  },
  {
    id: "HIG-2024-05-10-0830",
    title: "Industry Readiness Report",
    desc: "Analysis of your industry readiness and career preparedness.",
    tag: "Readiness",
    type: "benchmark",
    date: "May 10, 2024",
    time: "11:30 AM",
    icon: Briefcase,
    color: "indigo",
  },
  {
    id: "HIG-2024-05-08-1645",
    title: "Technical Skills Deep Dive",
    desc: "Detailed analysis of your technical skills and proficiency levels.",
    tag: "Technical",
    type: "capability",
    date: "May 08, 2024",
    time: "03:45 PM",
    icon: Code2,
    color: "cyan",
  },
];

export function ReportsDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportsList, setReportsList] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Filtered reports calculation
  const filteredReports = useMemo(() => {
    return reportsList.filter((item) => {
      const matchesTab = activeTab === "all" || item.type === activeTab;
      const matchesQuery =
        searchQuery.trim() === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [reportsList, activeTab, searchQuery]);

  const handleAddNewReport = (title: string, tag: string) => {
    const newReport: ReportItem = {
      id: `HIG-2024-05-${Math.floor(Math.random() * 89 + 10)}-${Math.floor(Math.random() * 8900 + 1000)}`,
      title,
      desc: `Generated report analysis for ${title}.`,
      tag,
      type: tag === "Benchmark" ? "benchmark" : tag === "Progress" ? "progress" : "capability",
      date: "Just now",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      icon: Shield,
      color: "violet",
    };
    setReportsList((prev) => [newReport, ...prev]);
  };

  const handleFeedback = () => {
    setFeedbackSent(true);
    setTimeout(() => setFeedbackSent(false), 2500);
  };

  const handleDownloadReport = (e: React.MouseEvent, reportId: string) => {
    e.preventDefault();
    e.stopPropagation();
    window.location.assign(`/reports/${reportId}?download=true`);
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Reports
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Comprehensive insights and reports about your capabilities and growth.
          </p>
        </div>

      </div>

      {/* ── Filter Tabs Row ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar text-xs font-semibold border-b border-[#1b2345]/60">
        {[
          { id: "all", label: "All Reports" },
          { id: "capability", label: "Capability Reports" },
          { id: "benchmark", label: "Benchmark Reports" },
          { id: "progress", label: "Progress Reports" },
          { id: "custom", label: "Custom Reports" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-violet-600/30 text-violet-300 border border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] font-bold"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#0e142a]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Search & Filter Controls Bar ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[#0b1022] border border-[#1b2345]">
        {/* Search Input Box */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0e142a] border border-[#1e2648] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300 cursor-pointer">
            <span>All Types</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300 cursor-pointer">
            <span>All Time</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-300 cursor-pointer">
            <span className="text-slate-500">Sort by:</span>
            <span className="text-slate-200">Latest</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
      </div>

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Generated Reports List (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {filteredReports.length === 0 ? (
            <div className="p-8 text-center bg-[#0b1022] border border-[#1b2345] rounded-2xl space-y-2">
              <FileCode className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-sm font-bold text-slate-300">No reports found</div>
              <p className="text-xs text-slate-500">Try adjusting your search filter.</p>
            </div>
          ) : (
            filteredReports.map((report) => {
              const Icon = report.icon;
              return (
                <div
                  key={report.id}
                  className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-500/40 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 flex-shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-100">{report.title}</h3>
                      <p className="text-xs text-slate-400">{report.desc}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="px-2.5 py-0.5 rounded-full bg-violet-600/20 text-violet-300 text-[10px] font-bold border border-violet-500/30">
                          {report.tag}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 border-[#1b2345] pt-3 sm:pt-0 flex-shrink-0">
                    <div className="text-right text-[11px] text-slate-400 space-y-0.5">
                      <div className="flex items-center justify-end gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{report.date}</span>
                      </div>
                      <div className="flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{report.time}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/reports/${report.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all"
                      >
                        View Report
                      </Link>
                      <button
                        onClick={(e) => handleDownloadReport(e, report.id)}
                        className="p-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-400 hover:text-white transition-colors"
                        title="Download Report PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Pagination Controls */}
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
            >
              ← Previous
            </button>

            {[1, 2, 3, 4, 5].map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                  currentPage === page
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-[#0e142a] border border-[#1e2648] text-slate-400 hover:text-white"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(5, p + 1))}
              className="px-3 py-1.5 rounded-xl bg-[#0e142a] border border-[#1e2648] text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Next →
            </button>
          </div>
        </div>

        {/* Right Column: Overview Widgets (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Genome Summary Thumbnail Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Genome Summary</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Mini Radar Chart Overview */}
            <div className="py-2 flex items-center justify-center">
              <div className="w-full max-w-[260px]">
                <RadarOverview showLegend={true} />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 pt-3 border-t border-[#1b2345] text-xs">
              <span className="text-slate-400">Overall Score</span>
              <span className="text-xl font-extrabold text-white">81%</span>
              <span className="text-emerald-400 font-bold">Good Match</span>
            </div>
          </div>

          {/* Reports Over Time Bar Chart Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Reports Over Time</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            {/* Bar Chart Dec - May */}
            <div className="flex items-end justify-between h-32 px-2 pt-4">
              {[
                { month: "Dec", val: 4, height: "20%" },
                { month: "Jan", val: 7, height: "35%" },
                { month: "Feb", val: 10, height: "50%" },
                { month: "Mar", val: 13, height: "65%" },
                { month: "Apr", val: 16, height: "80%" },
                { month: "May", val: 18, height: "95%" },
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                  <div
                    className={`w-6 rounded-t-md transition-all ${
                      idx === 5
                        ? "bg-gradient-to-t from-violet-600 to-indigo-500 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                        : "bg-indigo-600/30"
                    }`}
                    style={{ height: item.height }}
                  />
                  <span className="text-[10px] text-slate-400 font-medium">{item.month}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#1b2345] text-xs">
              <div>
                <div className="text-[10px] text-slate-400">Total Reports Generated</div>
                <div className="text-xl font-extrabold text-white mt-0.5">{reportsList.length + 62}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">This Month</div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-extrabold text-white">12</span>
                  <span className="text-xs font-bold text-emerald-400">↑ 33%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Downloads Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                <span>Recent Downloads</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                View all
              </button>
            </div>

            <div className="space-y-3">
              {/* Item 1 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-violet-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200">Complete Capability Report</div>
                    <div className="text-[10px] text-slate-400">May 20, 2024 • PDF • 2.4 MB</div>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDownloadReport(e, "HIG-2024-05-20-1456")}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  title="Download Report PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Item 2 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200">Lead Frontend Engineer Benchmark</div>
                    <div className="text-[10px] text-slate-400">May 18, 2024 • PDF • 1.8 MB</div>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDownloadReport(e, "HIG-2024-05-18-0912")}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  title="Download Report PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-emerald-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 flex-shrink-0">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200">Growth Progress Report</div>
                    <div className="text-[10px] text-slate-400">May 15, 2024 • PDF • 1.2 MB</div>
                  </div>
                </div>
                <button
                  onClick={(e) => handleDownloadReport(e, "HIG-2024-05-15-1823")}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  title="Download Report PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generate Report Modal */}
      <GenerateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGenerated={handleAddNewReport}
      />
    </div>
  );
}
