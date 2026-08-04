import { Metadata } from "next";
import { ReportsDashboard } from "@/components/reports/reports-dashboard";

export const metadata: Metadata = {
  title: "Reports | HIGGS.AI",
};

export default function ReportsPage() {
  return (
    <div className="animate-fade-in">
      <ReportsDashboard />
    </div>
  );
}
