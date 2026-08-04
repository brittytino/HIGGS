import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBenchmarkRoles, getGenome } from "@/lib/api";
import { BenchmarkDashboard } from "@/components/benchmark/benchmark-dashboard";

export const metadata: Metadata = {
  title: "Benchmark Compare | HIGGS.AI",
};

export default async function BenchmarkPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const token = (session as any).accessToken as string;

  const [{ roles }, genome] = await Promise.all([
    getBenchmarkRoles(token),
    getGenome(token),
  ]);

  return (
    <div className="animate-fade-in">
      <BenchmarkDashboard roles={roles} genome={genome} />
    </div>
  );
}
