import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getGenome, getCompetencyNarration, getEvidence, compareBenchmark, type Competency, type GenomeData } from "@/lib/api";
import { CompetencyDetail } from "@/components/genome/competency-detail";

interface Props {
  params: Promise<{
    competency: string;
  }>;
}

/** Convert URL slug "technical-depth" → "Technical_Depth" for genome lookup */
function slugToKey(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("_");
}

/** Convert URL slug "technical-depth" → display label "Technical Depth" */
function slugToDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const formattedName = slugToDisplayName(resolvedParams.competency);
  return {
    title: `${formattedName} | Capability Genome | HIGGS.AI`,
  };
}

export default async function CompetencyDetailPage({ params }: Props) {
  const session = await auth();
  const token = (session as any)?.accessToken as string;
  if (!session?.user || !token) redirect("/sign-in");

  const resolvedParams = await params;
  const competencyKey = slugToKey(resolvedParams.competency);
  const displayName = slugToDisplayName(resolvedParams.competency);

  // Fetch genome, narration, evidence records, and benchmark gap data in parallel
  const [genome, narrationResult, evidenceRecords, benchmarkData] = await Promise.all([
    getGenome(token),
    getCompetencyNarration(token, resolvedParams.competency),
    getEvidence(token),
    compareBenchmark(token, "SOFTWARE_ENGINEER"),
  ]);

  // Extract the matching competency from the genome (fall back to null if not found)
  const competency: Competency | null =
    genome?.competencies?.find(
      (c: Competency) =>
        c?.competencyName === competencyKey ||
        c?.competencyName?.toLowerCase() === competencyKey.toLowerCase()
    ) ?? null;

  // Extract the gap for this specific competency from benchmark data
  const gapData =
    benchmarkData?.gaps?.find(
      (g) => g?.competencyName?.toLowerCase() === competencyKey.toLowerCase()
    ) ?? null;

  return (
    <div className="animate-fade-in">
      <CompetencyDetail
        competencyName={displayName}
        competencyKey={competencyKey}
        competency={competency}
        narration={narrationResult?.narration}
        evidenceList={evidenceRecords}
        gapData={gapData}
        graphSkills={(genome?.graph as any)?.skills ?? []}
      />

    </div>
  );
}


