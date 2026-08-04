import { Metadata } from "next";
import { EvidenceDashboard } from "@/components/evidence/evidence-dashboard";

export const metadata: Metadata = {
  title: "Evidence Center | HIGGS.AI",
};

export default function EvidencePage() {
  return (
    <div className="animate-fade-in">
      <EvidenceDashboard />
    </div>
  );
}
