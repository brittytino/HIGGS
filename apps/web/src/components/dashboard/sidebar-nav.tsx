"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Network,
  Award,
  UploadCloud,
  BarChart2,
  Sparkles,
  FileText,
  User,
  Settings,
} from "lucide-react";

export function SidebarNav() {
  const pathname = usePathname();

  const isDashboardActive = pathname === "/dashboard" || pathname === "/";
  const isGenomeActive = pathname === "/genome";
  const isCompetencyActive = pathname.startsWith("/genome/") && pathname !== "/genome";
  const isEvidenceActive = pathname === "/evidence";
  const isBenchmarkActive = pathname === "/benchmark";
  const isRecommendationsActive = pathname === "/recommendations";
  const isReportsActive = pathname === "/reports" || pathname.startsWith("/reports/");
  const isProfileActive = pathname === "/profile";
  const isSettingsActive = pathname === "/settings";

  return (
    <div className="space-y-6">
      {/* Primary Main Active Dashboard Button */}
      <div>
        <Link
          href="/dashboard"
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
            isDashboardActive
              ? "bg-gradient-to-r from-indigo-600/30 to-violet-600/20 border-indigo-500/30 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]"
              : "border-transparent text-slate-400 hover:text-white hover:bg-slate-800/40"
          }`}
        >
          <LayoutDashboard className={`h-4.5 w-4.5 ${isDashboardActive ? "text-indigo-400" : "text-slate-400"}`} />
          <span>Intelligence Dashboard</span>
        </Link>
      </div>

      {/* Nav Group 1: INTELLIGENCE */}
      <div className="space-y-1">
        <div className="px-3 text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-2">
          INTELLIGENCE
        </div>
        <nav className="space-y-1">
          <Link
            href="/genome"
            className={`sidebar-nav-item ${isGenomeActive ? "active" : ""}`}
          >
            <Network className="h-4 w-4" />
            Capability Genome
          </Link>
          <Link
            href="/genome/technical-depth"
            className={`sidebar-nav-item ${isCompetencyActive ? "active" : ""}`}
          >
            <Award className="h-4 w-4" />
            Competency Detail
          </Link>
          <Link
            href="/evidence"
            className={`sidebar-nav-item ${isEvidenceActive ? "active" : ""}`}
          >
            <UploadCloud className="h-4 w-4" />
            Evidence Center
          </Link>
          <Link
            href="/benchmark"
            className={`sidebar-nav-item ${isBenchmarkActive ? "active" : ""}`}
          >
            <BarChart2 className="h-4 w-4" />
            Benchmark Compare
          </Link>
        </nav>
      </div>

      {/* Nav Group 2: INSIGHTS & REPORTS */}
      <div className="space-y-1">
        <div className="px-3 text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-2">
          INSIGHTS
        </div>
        <nav className="space-y-1">
          <Link
            href="/recommendations"
            className={`sidebar-nav-item ${isRecommendationsActive ? "active" : ""}`}
          >
            <Sparkles className="h-4 w-4 text-violet-400" />
            AI Recommendations
          </Link>
          <Link
            href="/reports"
            className={`sidebar-nav-item ${isReportsActive ? "active" : ""}`}
          >
            <FileText className="h-4 w-4" />
            Reports
          </Link>
        </nav>
      </div>

      {/* Nav Group 3: ACCOUNT */}
      <div className="space-y-1">
        <div className="px-3 text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-2">
          ACCOUNT
        </div>
        <nav className="space-y-1">
          <Link
            href="/profile"
            className={`sidebar-nav-item ${isProfileActive ? "active" : ""}`}
          >
            <User className="h-4 w-4" />
            Profile
          </Link>
          <Link
            href="/settings"
            className={`sidebar-nav-item ${isSettingsActive ? "active" : ""}`}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>
      </div>
    </div>
  );
}

