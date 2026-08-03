"use client";

import { useState, useRef, useMemo } from "react";
import Link from "next/link";
import {
  UploadCloud,
  Github,
  Plus,
  Info,
  CheckCircle2,
  FileText,
  Award,
  Boxes,
  Briefcase,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Search,
  Check,
} from "lucide-react";
import { EvidenceDonut } from "@/components/dashboard/evidence-donut";

interface TimelineItem {
  id: string;
  title: string;
  type: string;
  category: "Uploads" | "GitHub" | "Projects" | "Certificates" | "Experience" | "Simulations";
  date: string;
  status: string;
  tags: string[];
  icon: any;
  color: string;
}

const INITIAL_TIMELINE: TimelineItem[] = [
  {
    id: "ev-1",
    title: "awesome-portfolio",
    type: "GitHub Repository Synced",
    category: "GitHub",
    date: "Today, 08:30 AM",
    status: "Processed",
    tags: ["Code", "React", "Node.js"],
    icon: Github,
    color: "violet",
  },
  {
    id: "ev-2",
    title: "Arjun_Kumar_Resume.pdf",
    type: "Resume Uploaded",
    category: "Uploads",
    date: "Yesterday, 04:15 PM",
    status: "Processed",
    tags: ["Resume", "Ingested"],
    icon: FileText,
    color: "indigo",
  },
  {
    id: "ev-3",
    title: "AWS-SAA-Certificate.pdf",
    type: "AWS Solutions Architect Certificate",
    category: "Certificates",
    date: "3 days ago",
    status: "Processed",
    tags: ["Certification", "AWS"],
    icon: Award,
    color: "emerald",
  },
  {
    id: "ev-4",
    title: "Ecommerce_Project.pdf",
    type: "E-commerce Proposal Document",
    category: "Projects",
    date: "May 15, 2024",
    status: "Processed",
    tags: ["Project", "Architecture"],
    icon: FileText,
    color: "amber",
  },
  {
    id: "ev-5",
    title: "Backend Development Simulation",
    type: "Simulation Completed",
    category: "Simulations",
    date: "May 10, 2024",
    status: "Processed",
    tags: ["Simulation", "Node.js", "Express"],
    icon: Boxes,
    color: "blue",
  },
  {
    id: "ev-6",
    title: "Frontend Developer Intern",
    type: "Added Experience",
    category: "Experience",
    date: "May 02, 2024",
    status: "Processed",
    tags: ["Experience", "Frontend"],
    icon: Briefcase,
    color: "violet",
  },
];

export function EvidenceDashboard() {
  const [activeTab, setActiveTab] = useState("All Evidence");
  const [timeline, setTimeline] = useState<TimelineItem[]>(INITIAL_TIMELINE);
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTimeline = useMemo(() => {
    return timeline.filter((item) => {
      const matchesTab = activeTab === "All Evidence" || item.category === activeTab;
      const matchesSearch =
        searchQuery.trim() === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [timeline, activeTab, searchQuery]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const newItem: TimelineItem = {
      id: `ev-${Date.now()}`,
      title: file.name,
      type: "Custom Document Uploaded",
      category: "Uploads",
      date: "Just now",
      status: "Processed",
      tags: ["Uploaded", "Document"],
      icon: FileText,
      color: "emerald",
    };

    setTimeline((prev) => [newItem, ...prev]);
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Evidence Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload and connect evidence to enrich your Capability Genome.
          </p>
        </div>

        {/* Right Header Toolbar Controls */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <Link
            href="/reports"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <span>📋 Ingestion Summary</span>
          </Link>
        </div>
      </div>

      {/* ── Filter Tabs Row & Search Input ────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1b2345]/60 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar text-xs font-semibold">
          {[
            "All Evidence",
            "Uploads",
            "GitHub",
            "Projects",
            "Certificates",
            "Experience",
            "Simulations",
          ].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
                activeTab === tab
                  ? "bg-violet-600/30 text-violet-300 border border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-[#0e142a]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Filter evidence..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50"
          />
        </div>
      </div>

      {/* ── Top Action Cards Row (3 Integration Cards + Ingestion Summary) ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Upload Evidence Dropzone */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-dashed border-[#1e2648] hover:border-violet-500/50 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <UploadCloud className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-slate-100">Upload Evidence</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Drag &amp; drop files here, or browse PDF, DOCX, ZIP files.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all shadow-[0_0_12px_rgba(139,92,246,0.3)]"
          >
            Browse Files
          </button>
        </div>

        {/* Card 2: Connect GitHub */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] hover:border-blue-500/40 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-slate-100">
                <Github className="w-4.5 h-4.5" />
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                ✓ Connected
              </span>
            </div>
            <h3 className="text-xs font-bold text-slate-100">Connect GitHub</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Sync repositories, commits, pull requests &amp; code history.
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-slate-500">Last synced: Today, 08:30 AM</span>
            <Link href="/settings" className="text-violet-400 font-semibold hover:underline">
              Manage →
            </Link>
          </div>
        </div>

        {/* Card 3: Add Project Manually */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Plus className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-bold text-slate-100">Add Project Manually</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Add real-world projects, architecture diagrams &amp; impact details.
            </p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-emerald-500/40 text-slate-200 text-xs font-semibold transition-all"
          >
            Add Project
          </button>
        </div>

        {/* Card 4: Ingestion Summary Donut */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
            <EvidenceDonut compact showLegend={false} />
          </div>

          <div className="space-y-1 text-xs flex-1 min-w-0">
            <div className="font-bold text-slate-200">Ingestion Summary</div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
              <span>Processed: <strong className="text-slate-200">28</strong></span>
              <span>Successful: <strong className="text-emerald-400">26</strong></span>
              <span>Failed: <strong className="text-rose-400">2</strong></span>
              <span className="text-emerald-400 font-bold">• Auto ON</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Timeline Feed (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              <span>Evidence Timeline Feed</span>
              <Info className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <span className="text-xs text-slate-400">Showing {filteredTimeline.length} items</span>
          </div>

          {/* Timeline Feed List */}
          <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#1b2345]">
            {filteredTimeline.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.id} className="relative space-y-1.5 text-xs">
                  <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-400 flex items-center justify-center">
                    <Icon className="w-2.5 h-2.5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[9px] font-bold">
                      ✓ {item.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">{item.type} • {item.date}</div>
                  <div className="flex items-center gap-1.5 pt-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-[#0e142a] border border-[#1e2648] text-slate-300 text-[9px] font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Evidence Quality & Insights (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quality Meter Card */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-300 uppercase tracking-wider">Overall Evidence Quality</span>
              <span className="font-bold text-violet-400">87%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 w-[87%]" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Diversity Score: <strong className="text-emerald-400">Good</strong></span>
              <span className="text-emerald-400 font-bold">Very High Quality</span>
            </div>
          </div>

          {/* Most Impactful Evidence */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              ⭐️ Most Impactful Evidence
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                <span className="font-semibold text-slate-200">awesome-portfolio</span>
                <span className="text-emerald-400 font-bold">+12 pts</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                <span className="font-semibold text-slate-200">Backend Development Simulation</span>
                <span className="text-emerald-400 font-bold">+8 pts</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                <span className="font-semibold text-slate-200">AWS Solutions Architect Certificate</span>
                <span className="text-emerald-400 font-bold">+6 pts</span>
              </div>
            </div>
          </div>

          {/* Tips to Improve */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
              Tips to Improve
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400" />
                <span>Add 2-3 more real-world projects</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400" />
                <span>Keep your GitHub active with recent commits</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400" />
                <span>Add complete experience details</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
