import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { GenomeDashboard } from "@/components/genome/genome-dashboard";

export const metadata: Metadata = {
  title: "Capability Genome | HIGGS.AI",
};

export default async function GenomePage() {
  const session = await auth();

  return (
    <div className="animate-fade-in">
      <GenomeDashboard genome={{ userId: session?.user?.id }} />
    </div>
  );
}
