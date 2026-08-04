import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getGenome } from "@/lib/api";
import { GenomeDashboard } from "@/components/genome/genome-dashboard";

export const metadata: Metadata = {
  title: "Capability Genome | HIGGS.AI",
};

export default async function GenomePage() {
  const session = await auth();
  const token = (session as any)?.accessToken as string;
  if (!session?.user || !token) redirect("/sign-in");
  const genome = await getGenome(token);

  // No evidence yet → redirect to Evidence Center to get started
  if (!genome || genome.evidenceCount === 0) {
    redirect("/evidence");
  }

  return (
    <div className="animate-fade-in">
      <GenomeDashboard genome={genome} />
    </div>
  );
}
