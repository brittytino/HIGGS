import { Metadata } from "next";
import { BenchmarkDashboard } from "@/components/benchmark/benchmark-dashboard";

export const metadata: Metadata = {
  title: "Benchmark Compare | HIGGS.AI",
};

export default function BenchmarkPage() {
  return (
    <div className="animate-fade-in">
      <BenchmarkDashboard />
    </div>
  );
}
