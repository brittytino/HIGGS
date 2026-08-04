import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getGenome, compareBenchmark, getBenchmarkRoles } from "@/lib/api";
import { RecommendationsDashboard } from "@/components/recommendations/recommendations-dashboard";

export const metadata: Metadata = {
  title: "AI Recommendations | HIGGS.AI",
};

/** Default role for initial benchmark comparison */
const DEFAULT_ROLE = "SOFTWARE_ENGINEER";

export default async function RecommendationsPage() {
  const session = await auth();
  const token = (session as any)?.accessToken as string;
  if (!session?.user || !token) redirect("/sign-in");

  // Fetch genome + benchmark comparison + available roles in parallel
  const [genomeData, benchmarkData, rolesData] = await Promise.all([
    getGenome(token),
    compareBenchmark(token, DEFAULT_ROLE),
    getBenchmarkRoles(token),
  ]);

  return (
    <div className="animate-fade-in">
      <RecommendationsDashboard
        genomeData={genomeData}
        benchmarkData={benchmarkData}
        availableRoles={rolesData.roles}
        initialRole={DEFAULT_ROLE}
      />
    </div>
  );
}

