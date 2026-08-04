"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  Mail,
  MapPin,
  Linkedin,
  Calendar,
  Circle,
  Target,
  Shield,
  Folder,
  Sparkles,
  Boxes,
  Star,
  GraduationCap,
  Briefcase,
  Globe,
  Clock,
  Github,
  Plus,
  FileText,
  CheckCircle2,
  Award,
  ChevronRight,
  Lock,
  ShieldCheck,
  KeyRound,
  ExternalLink,
} from "lucide-react";

export function ProfileDashboard({ sessionUser }: { sessionUser?: any }) {
  const [skillTab, setSkillTab] = useState<"top" | "all">("top");

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-slate-100">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Profile
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your profile, preferences and account settings.
          </p>
        </div>

        {/* Right Edit Profile Button */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <Link
            href="/settings"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* ── User Identity Banner ────────────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left User Identity Details */}
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-3xl font-extrabold shadow-[0_0_20px_rgba(139,92,246,0.35)] flex-shrink-0 overflow-hidden">
              {sessionUser?.name?.[0] || "A"}
            </div>
            <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-violet-600 text-white border-2 border-[#0b1022]">
              <Sparkles className="w-3 h-3" />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">
                {sessionUser?.name || "Arjun Mehta"}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-300 text-[10px] font-bold border border-blue-500/30">
                Student
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-500" />
                {sessionUser?.email || "arjunmehta21@gmail.com"}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500" />
                Bengaluru, Karnataka, India
              </span>
            </div>

            <div className="flex items-center gap-1 text-blue-400 hover:underline cursor-pointer">
              <Linkedin className="w-3 h-3" />
              <span>linkedin.com/in/arjunmehta</span>
            </div>
          </div>
        </div>

        {/* Right Bio Quote & Meta Stats */}
        <div className="space-y-3 text-xs w-full lg:w-auto border-t lg:border-t-0 border-[#1b2345] pt-4 lg:pt-0">
          <p className="italic text-slate-300 text-xs leading-relaxed max-w-xs">
            &ldquo;Building scalable solutions and learning every day.&rdquo;
          </p>

          <div className="flex items-center gap-6 text-[11px] text-slate-400 pt-1">
            <div>
              <div className="flex items-center gap-1 text-slate-500">
                <Calendar className="w-3 h-3" />
                <span>Member Since</span>
              </div>
              <div className="font-semibold text-slate-200 mt-0.5">Jan 15, 2024</div>
            </div>

            <div>
              <div className="flex items-center gap-1 text-slate-500">
                <Circle className="w-2.5 h-2.5 fill-emerald-400 text-emerald-400" />
                <span>Last Active</span>
              </div>
              <div className="font-semibold text-emerald-400 mt-0.5">Online</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Key Metrics Ribbon Bar (6 Cards Across) ────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-violet-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Target className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Overall Match Score</div>
          <div className="text-xl font-extrabold text-white tracking-tight">81%</div>
          <div className="text-[10px] font-bold text-emerald-400">Good Match</div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-violet-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-2">
            <Shield className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Genome Strength</div>
          <div className="text-xl font-extrabold text-white tracking-tight">72%</div>
          <div className="text-[10px] font-bold text-emerald-400">Strong</div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-blue-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2">
            <Folder className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Evidence Added</div>
          <div className="text-xl font-extrabold text-white tracking-tight">24</div>
          <div className="text-[10px] text-slate-500">Across 6 Sources</div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-violet-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Skills Identified</div>
          <div className="text-xl font-extrabold text-white tracking-tight">48</div>
          <div className="text-[10px] text-slate-500">Technical + Soft Skills</div>
        </div>

        {/* Metric 5 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-violet-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-2">
            <Boxes className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Simulations Completed</div>
          <div className="text-xl font-extrabold text-white tracking-tight">6</div>
          <div className="text-[10px] text-slate-500">Hands-on Simulations</div>
        </div>

        {/* Metric 6 */}
        <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-1 hover:border-amber-500/30 transition-all">
          <div className="w-7 h-7 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2">
            <Star className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Recommendations</div>
          <div className="text-xl font-extrabold text-white tracking-tight">12</div>
          <div className="text-[10px] text-slate-500">Active Actions</div>
        </div>
      </div>

      {/* ── Main 3-Column Grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: About Me & Connected Accounts (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* About Me Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              About Me
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Computer Science student passionate about full-stack development, system design and AI. I enjoy building products that solve real-world problems.
            </p>

            <div className="space-y-3 pt-2 text-xs border-t border-[#1b2345]">
              {/* Education */}
              <div className="flex items-start gap-3">
                <GraduationCap className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400">Education</div>
                  <div className="font-bold text-slate-100">B.Tech in Computer Science Engineering</div>
                  <div className="text-[11px] text-slate-400">RV College of Engineering, Bengaluru • 2022 – 2026</div>
                </div>
              </div>

              {/* Current Role */}
              <div className="flex items-start gap-3">
                <Briefcase className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400">Current Role</div>
                  <div className="font-bold text-slate-100">Student</div>
                  <div className="text-[11px] text-slate-400">Actively learning and building</div>
                </div>
              </div>

              {/* Target Role */}
              <div className="flex items-start gap-3">
                <Target className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400">Target Role</div>
                  <div className="font-bold text-slate-100">Lead Frontend Engineer</div>
                  <div className="text-[11px] text-slate-400">Software Engineering • Primary Goal</div>
                </div>
              </div>

              {/* Languages */}
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400">Languages</div>
                  <div className="text-[11px] text-slate-200">
                    English (Fluent) • Hindi (Fluent) • Kannada (Native)
                  </div>
                </div>
              </div>

              {/* Timezone */}
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-[10px] text-slate-400">Timezone</div>
                  <div className="text-[11px] text-slate-200">
                    IST (UTC +05:30) • India Standard Time
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Connected Accounts Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              Connected Accounts
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {/* GitHub */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col items-center justify-center text-center space-y-1">
                <Github className="w-5 h-5 text-slate-200" />
                <div className="font-bold text-slate-200">GitHub</div>
                <span className="text-[10px] font-bold text-emerald-400">Connected</span>
              </div>

              {/* LinkedIn */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col items-center justify-center text-center space-y-1">
                <Linkedin className="w-5 h-5 text-blue-400" />
                <div className="font-bold text-slate-200">LinkedIn</div>
                <span className="text-[10px] font-bold text-emerald-400">Connected</span>
              </div>

              {/* Google Drive */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col items-center justify-center text-center space-y-1">
                <Folder className="w-5 h-5 text-amber-400" />
                <div className="font-bold text-slate-200">Google Drive</div>
                <span className="text-[10px] font-bold text-emerald-400">Connected</span>
              </div>

              {/* Connect More */}
              <div className="p-3 rounded-xl bg-[#0e142a] border border-dashed border-[#1e2648] hover:border-violet-500/40 cursor-pointer flex flex-col items-center justify-center text-center space-y-1 transition-all">
                <Plus className="w-5 h-5 text-slate-400" />
                <div className="text-[11px] font-bold text-slate-400">Connect More</div>
                <span className="text-[9px] text-slate-500">Accounts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Activity Timeline (4 cols) */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Activity Timeline
              </h3>
              <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                View all
              </button>
            </div>

            {/* Vertical Timeline Feed */}
            <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#1b2345]">
              {/* Item 1 */}
              <div className="relative space-y-1 text-xs">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                  <Folder className="w-2.5 h-2.5" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">Resume_ArjunMehta.pdf</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-bold">
                    ✓ Ingested
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">File Upload • May 19, 2024 10:42 AM</div>
              </div>

              {/* Item 2 */}
              <div className="relative space-y-1 text-xs">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center">
                  <Github className="w-2.5 h-2.5" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">Connected GitHub</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-[9px] font-bold">
                    Sync Completed
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">Repository Sync • May 18, 2024 08:15 PM</div>
              </div>

              {/* Item 3 */}
              <div className="relative space-y-1 text-xs">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center">
                  <FileText className="w-2.5 h-2.5" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">Data Analytics Project.pdf</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-bold">
                    ✓ Ingested
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">Project Document • May 17, 2024 04:33 PM</div>
              </div>

              {/* Item 4 */}
              <div className="relative space-y-1 text-xs">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-400 flex items-center justify-center">
                  <Award className="w-2.5 h-2.5" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">AWS Solutions Architect</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-bold">
                    ✓ Ingested
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">Certificate • May 16, 2024 11:21 AM</div>
              </div>

              {/* Item 5 */}
              <div className="relative space-y-1 text-xs">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-amber-600/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                  <Boxes className="w-2.5 h-2.5" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">Backend Developer Simulation</span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-[9px] font-bold">
                    Completed
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">Simulation • May 14, 2024 06:12 PM</div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Skills Overview & Achievements (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Skills Overview Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Skills Overview
              </h3>
              <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                View all
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e142a] border border-[#1e2648] text-[11px]">
              <button
                onClick={() => setSkillTab("top")}
                className={`flex-1 py-1 rounded-lg font-bold transition-all ${
                  skillTab === "top" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Top Skills
              </button>
              <button
                onClick={() => setSkillTab("all")}
                className={`flex-1 py-1 rounded-lg font-bold transition-all ${
                  skillTab === "all" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                All Skills
              </button>
            </div>

            {/* Skills List */}
            <div className="space-y-3 text-xs">
              {/* JavaScript */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">JavaScript</span>
                  <span className="font-bold text-emerald-400">92/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[92%]" />
                </div>
              </div>

              {/* React */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">React</span>
                  <span className="font-bold text-emerald-400">88/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[88%]" />
                </div>
              </div>

              {/* System Design */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">System Design</span>
                  <span className="font-bold text-emerald-400">85/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[85%]" />
                </div>
              </div>

              {/* Node.js */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Node.js</span>
                  <span className="font-bold text-emerald-400">82/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[82%]" />
                </div>
              </div>

              {/* Problem Solving */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Problem Solving</span>
                  <span className="font-bold text-emerald-400">92/100</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 w-[92%]" />
                </div>
              </div>
            </div>

            <div className="pt-2 text-center border-t border-[#1b2345]">
              <Link
                href="/genome"
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 transition-colors"
              >
                <span>Explore all skills</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Achievements Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                Achievements
              </h3>
              <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                View all
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Badge 1 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400 flex-shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Consistency Champion</div>
                    <div className="text-[10px] text-slate-400">Added evidence for 7 consecutive days</div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">May 20, 2024</span>
              </div>

              {/* Badge 2 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 flex-shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Early Starter</div>
                    <div className="text-[10px] text-slate-400">Joined Higgs.Ai community</div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">Jan 15, 2024</span>
              </div>

              {/* Badge 3 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Rising Problem Solver</div>
                    <div className="text-[10px] text-slate-400">Top 20% in Problem Solving competency</div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">May 18, 2024</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Security & Privacy Bottom Ribbon ────────────────────────────────── */}
      <div className="p-4 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <div className="font-bold text-slate-200">Security &amp; Privacy</div>
            <div className="text-[11px] text-slate-400">
              Your data is encrypted and secure with us.{" "}
              <Link href="/privacy" className="text-violet-400 hover:underline">
                View Privacy Policy →
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-slate-400">
          <div className="flex items-center gap-2">
            <KeyRound className="w-3.5 h-3.5 text-slate-500" />
            <span>Two-factor Authentication</span>
            <span className="font-bold text-emerald-400">Enabled</span>
          </div>

          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>Data Encryption</span>
            <span className="font-bold text-slate-200">AES-256</span>
          </div>

          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            <span>Account Security</span>
            <span className="font-bold text-emerald-400">Strong</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
