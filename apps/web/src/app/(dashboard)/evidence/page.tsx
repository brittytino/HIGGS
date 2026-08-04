import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getEvidence, getEvidenceSummary } from "@/lib/api";
import { EvidenceDashboard } from "@/components/evidence/evidence-dashboard";

export const metadata: Metadata = {
  title: "Evidence Center | HIGGS.AI",
};

export default async function EvidencePage() {
  const session = await auth();
  const token = (session as any)?.accessToken as string;
  if (!session?.user || !token) redirect("/sign-in");

  const [evidence, summary] = await Promise.all([
    getEvidence(token),
    getEvidenceSummary(token),
  ]);

  return (
    <div className="animate-fade-in">
      <EvidenceDashboard initialEvidence={evidence} evidenceSummary={summary} />
    </div>
  );
}
