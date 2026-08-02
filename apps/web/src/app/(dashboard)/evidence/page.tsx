import { Metadata } from "next";
import { UploadZone } from "@/components/evidence/upload-zone";
import { fetchWithAuth } from "@/lib/api-client";
import { auth } from "@/lib/auth";
import { FileText, Github, Award, Briefcase, FileUp } from "lucide-react";
import { EvidenceTimeline } from "@/components/evidence/timeline";

export const metadata: Metadata = {
  title: "Evidence Center",
};

export default async function EvidencePage() {
  const session = await auth();
  let summary = null;
  
  // Phase 3 mock data: in a real app, this would be fetched from the API
  const mockTimelineEvents = [
    {
      id: "1",
      sourceType: "GITHUB",
      date: "2023-11-15",
      title: "Contributed to open source Next.js project",
      description: "Implemented a complex authentication flow using NextAuth.js.",
      skills: ["React", "Authentication", "TypeScript"]
    },
    {
      id: "2",
      sourceType: "CERTIFICATION",
      date: "2024-02-10",
      title: "AWS Certified Solutions Architect",
      description: "Demonstrated knowledge of distributed systems and cloud architecture.",
      skills: ["Cloud Architecture", "AWS", "System Design"]
    },
    {
      id: "3",
      sourceType: "CLOUDINARY_FILE",
      date: "2024-05-01",
      title: "Senior Engineer Resume Update",
      description: "Added 2 years of experience leading a team of 5 engineers.",
      skills: ["Leadership", "Mentorship", "Agile"]
    }
  ];

  try {
    summary = await fetchWithAuth("/user/evidence-summary");
  } catch (e) {
    console.error("Failed to fetch evidence summary", e);
  }

  return (
    <div className="space-y-12 animate-fade-in pb-12">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Evidence <span className="gradient-text">Center</span>
        </h1>
        <p className="text-slate-400">
          Upload artifacts to expand and recompute your capability genome.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UploadZone sessionToken={(session as any)?.accessToken} />

        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-lg text-white mb-4">Ingestion Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-indigo-500/10 pb-2">
                <span className="text-slate-400 flex items-center gap-2">
                  <Github className="h-4 w-4 text-indigo-400" /> Repositories Analysed
                </span>
                <span className="font-mono text-white">
                  {summary?.byType?.find((t: any) => t.sourceType === "GITHUB")?._count?.id || 0}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-indigo-500/10 pb-2">
                <span className="text-slate-400 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-400" /> Resumes & Docs
                </span>
                <span className="font-mono text-white">
                  {summary?.byType?.find((t: any) => ["CLOUDINARY_FILE", "PROJECT_DOC"].includes(t.sourceType))?._count?.id || 0}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-indigo-500/10 pb-2">
                <span className="text-slate-400 flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-400" /> Certifications
                </span>
                <span className="font-mono text-white">
                  {summary?.byType?.find((t: any) => t.sourceType === "CERTIFICATION")?._count?.id || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-sm text-indigo-200">
            <strong>Graph Context:</strong> Evidence builds the L1 graph. The GNN automatically recomputes your capabilities whenever new evidence completes extraction.
          </div>
        </div>
      </div>

      {/* Phase 3 Timeline Section */}
      <div className="mt-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Capability Timeline</h2>
          <p className="text-slate-400">Chronological history of your ingested capabilities.</p>
        </div>
        <EvidenceTimeline events={mockTimelineEvents} />
      </div>
    </div>
  );
}
