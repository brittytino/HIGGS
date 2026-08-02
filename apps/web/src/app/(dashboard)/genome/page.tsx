import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api-client";
import { GenomeDashboard } from "@/components/genome/genome-dashboard";

export const metadata: Metadata = {
  title: "Capability Genome",
};

export default async function GenomePage() {
  const session = await auth();
  
  // Fetch genome from AI Service (via our API proxy)
  let genome = null;
  let error = null;
  
  try {
    genome = await fetchWithAuth(`/gnn/genome/${session?.user?.id}`);
  } catch (e: any) {
    if (e.message.includes("404")) {
      error = "Genome not computed yet. Please upload evidence first.";
    } else {
      error = "Failed to fetch capability genome.";
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Capability <span className="gradient-text">Genome</span>
        </h1>
        <p className="text-slate-400">
          Your dynamic GNN-computed competency model.
        </p>
      </header>

      {error ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center border-dashed border-indigo-500/20">
          <div className="text-4xl mb-4">🧬</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Data Yet</h3>
          <p className="text-slate-400 mb-6 max-w-md">
            {error}
          </p>
          <a href="/evidence" className="btn-primary">
            Upload Evidence
          </a>
        </div>
      ) : (
        <GenomeDashboard genome={genome} />
      )}
    </div>
  );
}
