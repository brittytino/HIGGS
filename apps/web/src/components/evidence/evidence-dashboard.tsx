"use client";

import { useState, useRef, useMemo, useEffect } from "react";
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
  Search,
  Check,
  Clock,
  AlertCircle,
  XCircle,
  Eye,
  EyeOff,
  Cpu,
  Zap,
} from "lucide-react";
import { EvidenceDonut } from "@/components/dashboard/evidence-donut";
import { fetchWithAuth } from "@/lib/api-client";
import type { EvidenceRecord, EvidenceSummary } from "@/lib/api";
import { evidenceCategory } from "@/lib/api";

// ── Types ───────────────────────────────────────────────────────────────────

export interface ExtractedSkill {
  skillName: string;
  category: string;
  demonstratedConfidence: number;
  ontologyRef: string;
}

export type DisplayEvidence = {
  id: string;
  title: string;
  type: string;
  category: string;
  date: string;
  status: string;
  tags: string[];
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  isSeeded: boolean;
  rawRecord: EvidenceRecord;
  extractedSkills: ExtractedSkill[];
  extractedFeatures?: Record<string, any>;
  baseConfidence?: number;
};

const SOURCE_MAP: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; tags: string[] }> = {
  GITHUB: { icon: Github, color: "violet", tags: ["Code", "Repository"] },
  RESUME: { icon: FileText, color: "indigo", tags: ["Resume", "Ingested"] },
  CERTIFICATE: { icon: Award, color: "emerald", tags: ["Certification"] },
  PROJECT: { icon: FileText, color: "amber", tags: ["Project", "Document"] },
  SIMULATION: { icon: Boxes, color: "blue", tags: ["Simulation"] },
  EXPERIENCE: { icon: Briefcase, color: "violet", tags: ["Experience"] },
  DOCUMENT: { icon: FileText, color: "indigo", tags: ["Document"] },
  CLOUDINARY_FILE: { icon: FileText, color: "indigo", tags: ["Resume / Doc"] },
};

const STATUS_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  COMPLETED: CheckCircle2,
  PROCESSING: Clock,
  PENDING: Clock,
  FAILED: XCircle,
  ERROR: AlertCircle,
};

function STATUS_COLOR(status: string): string {
  if (status === "COMPLETED") return "emerald";
  if (status === "PROCESSING" || status === "PENDING") return "amber";
  return "rose";
}

function toDisplayEvidence(record: EvidenceRecord): DisplayEvidence {
  const sourceInfo = SOURCE_MAP[record.sourceType] ?? { icon: FileText, color: "slate", tags: [] };
  const meta = (record.metadata as Record<string, any>) || {};
  const title =
    meta?.filename ?? meta?.original_filename ?? meta?.repoName ?? meta?.name ?? record.sourceUrl ?? record.id;

  // Determine if record is hardcoded / demo seed data
  const isSeeded = Boolean(
    meta?.extractedSkills ||
    title === "Alex_Mercer_Resume.pdf" ||
    title === "awesome-portfolio" ||
    title === "AWS-SAA-Certificate.pdf" ||
    title === "Ecommerce_Architecture.pdf" ||
    title === "ml-experiments" ||
    title === "higgs-clone-project" ||
    title === "Google-Cloud-Certificate.pdf" ||
    title === "System_Design_Notes.pdf"
  );

  const extractedSkills = (meta?.skills as ExtractedSkill[]) ?? [];
  const extractedFeatures = (meta?.extractedFeatures as Record<string, any>) ?? {};
  const baseConfidence = meta?.baseConfidence as number | undefined;

  return {
    id: record.id,
    title,
    type: `${evidenceCategory(record.sourceType)} ${record.status === "COMPLETED" ? "Processed" : record.status}`,
    category: evidenceCategory(record.sourceType),
    date: new Date(record.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    status: record.status,
    tags: [...sourceInfo.tags],
    icon: sourceInfo.icon,
    iconColor: sourceInfo.color,
    isSeeded,
    rawRecord: record,
    extractedSkills,
    extractedFeatures,
    baseConfidence,
  };
}

function buildDonutData(summary: EvidenceSummary | null) {
  if (!summary?.byType?.length) return undefined;
  const colors = ["#8b5cf6", "#3b82f6", "#06b6d4", "#f59e0b", "#ec4899", "#10b981"];
  return summary.byType.map((t, i) => ({
    label: evidenceCategory(t.type),
    count: t.count,
    color: colors[i % colors.length],
  }));
}

// ── Component ─────────────────────────────────────────────────────────────────

interface EvidenceDashboardProps {
  initialEvidence: EvidenceRecord[];
  evidenceSummary: EvidenceSummary | null;
}

const ALL_CATEGORIES = ["All Evidence", "GitHub", "Documents", "Projects", "Certificates", "Experience", "Simulations"];

export function EvidenceDashboard({ initialEvidence, evidenceSummary }: EvidenceDashboardProps) {
  const [activeTab, setActiveTab] = useState("All Evidence");
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(initialEvidence);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showSeededData, setShowSeededData] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-poll for status updates when any item is PENDING or PROCESSING
  const hasPending = useMemo(
    () => evidence.some((e) => e.status === "PENDING" || e.status === "PROCESSING"),
    [evidence]
  );

  useEffect(() => {
    if (!hasPending) return;

    const interval = setInterval(async () => {
      try {
        const latest: EvidenceRecord[] = await fetchWithAuth("/evidence");
        if (latest && Array.isArray(latest)) {
          setEvidence(latest);
        }
      } catch (err) {
        console.error("Status polling failed:", err);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [hasPending]);

  const allDisplayItems = useMemo(() => evidence.map(toDisplayEvidence), [evidence]);

  const displayItems: DisplayEvidence[] = useMemo(() => {
    return allDisplayItems.filter((item) => {
      // Hide hardcoded/seeded demo records by default
      if (!showSeededData && item.isSeeded) {
        return false;
      }
      const matchesTab = activeTab === "All Evidence" || item.category === activeTab;
      const matchesSearch =
        searchQuery.trim() === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [allDisplayItems, activeTab, searchQuery, showSeededData]);

  const seededCount = useMemo(() => allDisplayItems.filter((i) => i.isSeeded).length, [allDisplayItems]);
  const userUploadedCount = useMemo(() => allDisplayItems.filter((i) => !i.isSeeded).length, [allDisplayItems]);

  const donutData = buildDonutData(evidenceSummary);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setIsUploading(true);

    try {
      let cloudinaryId: string | undefined = undefined;
      let cloudinaryUrl: string | undefined = undefined;

      // 1. Attempt Cloudinary upload if configured
      try {
        const sig = await fetchWithAuth(`/evidence/upload-signature?evidenceType=CLOUDINARY_FILE`);
        if (sig?.apiKey && sig.apiKey !== "your_api_key") {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", sig.apiKey);
          formData.append("timestamp", String(sig.timestamp));
          formData.append("signature", sig.signature);
          formData.append("folder", sig.folder ?? "higgs-evidence");

          const isPdf = file.type.includes("pdf") || file.name.toLowerCase().endsWith(".pdf");
          const resourceType = isPdf ? "raw" : "auto";

          const cdnRes = await fetch(
            `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`,
            { method: "POST", body: formData }
          );
          if (cdnRes.ok) {
            const cdnData = await cdnRes.json();
            cloudinaryId = cdnData.public_id;
            cloudinaryUrl = cdnData.secure_url;
            console.log("[Cloudinary Upload Success]", { public_id: cdnData.public_id, url: cdnData.secure_url });
          } else {
            const errData = await cdnRes.json();
            console.error("[Cloudinary Upload Failed]", cdnRes.status, errData);
          }

        }
      } catch (cdnErr) {
        console.warn("Cloudinary upload fallback to direct record:", cdnErr);
      }

      // 2. Create real EvidenceRecord in NestJS / PostgreSQL & trigger AI pipeline
      const newRecord: EvidenceRecord = await fetchWithAuth("/evidence", {
        method: "POST",
        body: JSON.stringify({
          sourceType: "CLOUDINARY_FILE",
          cloudinaryId: cloudinaryId ?? `local_${Date.now()}`,
          metadata: {
            filename: file.name,
            size: file.size,
            mimeType: file.type,
            cloudinaryUrl: cloudinaryUrl ?? null,
            uploadedAt: new Date().toISOString(),
          },
        }),
      });


      setEvidence((prev) => [newRecord, ...prev]);
    } catch (err) {
      console.error("Evidence upload failed:", err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in text-slate-100">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span>Evidence Center</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-violet-600/20 text-violet-400 border border-violet-500/30 font-semibold">
              Live AI Pipeline
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload PDF resumes to run OCR, NER skill classification &amp; GNN genome scoring in real time.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start lg:self-auto">
          {/* Seed Data Toggle */}
          <button
            onClick={() => setShowSeededData((prev) => !prev)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
              showSeededData
                ? "bg-violet-600/20 text-violet-300 border-violet-500/40 shadow-[0_0_12px_rgba(139,92,246,0.2)]"
                : "bg-[#0e142a] text-slate-400 border-[#1e2648] hover:text-slate-200 hover:border-slate-600"
            }`}
            title="Toggle between user-uploaded evidence and hardcoded demo seed data"
          >
            {showSeededData ? <Eye className="w-3.5 h-3.5 text-violet-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            <span>{showSeededData ? "Showing Seed Data" : "Seed Data Hidden"}</span>
            <span className="ml-1 px-1.5 py-0.5 rounded bg-[#161f3e] text-[10px] font-bold text-slate-300">
              {showSeededData ? `${seededCount} demo` : `${userUploadedCount} uploaded`}
            </span>
          </button>

          <Link
            href="/reports"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-indigo-500/40 text-slate-200 hover:text-white text-xs font-semibold transition-all"
          >
            <span>📋 Ingestion Summary</span>
          </Link>
        </div>
      </div>

      {/* ── Filter Tabs & Search ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1b2345]/60 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
          {ALL_CATEGORIES.map((tab) => (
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

      {/* ── Top Action Cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Upload Dropzone */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-dashed border-[#1e2648] hover:border-violet-500/50 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <UploadCloud className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-100">Upload PDF Resume</h3>
            <p className="text-[11px] text-slate-400 leading-snug">
              Select or drop PDF resumes to run OCR, NER skill extraction &amp; GNN scoring.
            </p>
          </div>
          <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-all shadow-[0_0_12px_rgba(139,92,246,0.3)] flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Processing AI Pipeline...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload PDF Resume</span>
              </>
            )}
          </button>
        </div>

        {/* Connect GitHub */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] hover:border-blue-500/40 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-slate-100">
                <Github className="w-4 h-4" />
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                ✓ Connected
              </span>
            </div>
            <h3 className="text-xs font-bold text-slate-100">Connect GitHub</h3>
            <p className="text-[11px] text-slate-400 leading-snug">Sync repositories, commits, pull requests &amp; code history.</p>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-slate-500">Auto-sync enabled</span>
            <Link href="/settings" className="text-violet-400 font-semibold hover:underline">Manage →</Link>
          </div>
        </div>

        {/* Add Project Manually */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-100">Add Project Manually</h3>
            <p className="text-[11px] text-slate-400 leading-snug">Add real-world projects, architecture diagrams &amp; impact details.</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-emerald-500/40 text-slate-200 text-xs font-semibold transition-all"
          >
            Add Project
          </button>
        </div>

        {/* Ingestion Summary Donut */}
        <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] flex items-center justify-between gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
            <EvidenceDonut data={donutData} compact showLegend={false} />
          </div>
          <div className="space-y-1 text-xs flex-1 min-w-0">
            <div className="font-bold text-slate-200">Ingestion Summary</div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
              <span>Total: <strong className="text-slate-200">{displayItems.length}</strong></span>
              <span>Done: <strong className="text-emerald-400">{displayItems.filter((i) => i.status === "COMPLETED").length}</strong></span>
              <span>Failed: <strong className="text-rose-400">{displayItems.filter((i) => i.status === "FAILED").length}</strong></span>
              <span className="text-emerald-400 font-bold">• AI Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Grid ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evidence Timeline Feed */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
          <div className="flex items-center justify-between border-b border-[#1b2345] pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">
                {showSeededData ? "All Evidence (Including Demo Seeds)" : "Uploaded Evidence AI Feed"}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {displayItems.length} {displayItems.length === 1 ? "item" : "items"}
            </span>
          </div>

          {displayItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3 border border-dashed border-[#1b2345] rounded-xl p-6">
              <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-slate-200">No uploaded resumes yet</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Upload your PDF resume above to start the AI service pipeline (OCR text extraction, NER skill identification, and GNN genome score computation).
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                >
                  Upload PDF Resume
                </button>
                <button
                  onClick={() => setShowSeededData(true)}
                  className="px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] hover:border-slate-600 text-slate-300 text-xs font-semibold transition-all"
                >
                  Show Demo Data ({seededCount})
                </button>
              </div>
            </div>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#1b2345]">
              {displayItems.map((item) => {
                const Icon = item.icon;
                const statusColor = STATUS_COLOR(item.status);
                const isResume = item.rawRecord.sourceType === "CLOUDINARY_FILE" || item.rawRecord.sourceType === "RESUME";

                return (
                  <div key={item.id} className="relative space-y-2 text-xs bg-[#0e142a]/60 border border-[#1e2648] p-4 rounded-xl">
                    <div className="absolute -left-8 top-4 w-6 h-6 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-400 flex items-center justify-center">
                      <Icon className="w-3 h-3" />
                    </div>

                    {/* Card Title & Status Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-slate-100 text-sm truncate">{item.title}</span>
                        {item.isSeeded && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-bold border border-slate-700">
                            Demo Seed
                          </span>
                        )}
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full bg-${statusColor}-500/15 text-${statusColor}-400 text-[10px] font-bold border border-${statusColor}-500/30 flex items-center gap-1`}>
                        {item.status === "COMPLETED" ? <CheckCircle2 className="w-3 h-3" /> : item.status === "FAILED" ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3 animate-spin" />}
                        <span>{item.status}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{item.type} • {item.date}</span>
                      <Link href="/genome/technical-depth" className="text-violet-400 hover:text-violet-300 font-semibold text-[10px]">
                        View in Genome →
                      </Link>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      {item.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded-md bg-[#0e142a] border border-[#1e2648] text-slate-300 text-[9px] font-semibold">
                          {tag}
                        </span>
                      ))}
                    </div>


                    {/* Processing State */}
                    {(item.status === "PROCESSING" || item.status === "PENDING") && (
                      <div className="mt-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 text-xs flex items-center gap-2">
                        <Clock className="w-4 h-4 animate-spin text-amber-400" />
                        <span>AI Service processing resume PDF (OCR, NER skill extraction &amp; GNN scoring)...</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Quality & Tips */}
        <div className="lg:col-span-5 space-y-6">
          {/* Evidence Quality Meter */}
          {evidenceSummary && (
            <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-300 uppercase tracking-wider">Overall Evidence Quality</span>
                <span className="font-bold text-violet-400">
                  {Math.round((evidenceSummary.completedEvidence / Math.max(1, evidenceSummary.totalEvidence)) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                  style={{ width: `${Math.round((evidenceSummary.completedEvidence / Math.max(1, evidenceSummary.totalEvidence)) * 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Diversity: <strong className="text-emerald-400">{evidenceSummary.byType.length >= 3 ? "Good" : "Improve"}</strong></span>
                <span className="text-emerald-400 font-bold">
                  {evidenceSummary.completedEvidence}/{evidenceSummary.totalEvidence} processed
                </span>
              </div>
            </div>
          )}

          {/* Tips to Improve */}
          <div className="p-5 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-3">
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Tips to Improve</h3>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <span>Upload updated PDF resumes with clear skill sections</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <span>Keep your GitHub active with recent commits</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <span>Add complete experience details and certifications</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
