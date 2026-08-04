import { Metadata } from "next";
import { RecommendationsDashboard } from "@/components/recommendations/recommendations-dashboard";

export const metadata: Metadata = {
  title: "AI Recommendations | HIGGS",
};

export default function RecommendationsPage() {
  return (
    <div className="animate-fade-in">
      <RecommendationsDashboard />
    </div>
  );
}
