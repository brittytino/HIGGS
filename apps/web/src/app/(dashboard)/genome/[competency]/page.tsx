import { Metadata } from "next";
import { CompetencyDetail } from "@/components/genome/competency-detail";

interface Props {
  params: Promise<{
    competency: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const formattedName = resolvedParams.competency
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    title: `${formattedName} | Capability Genome | HIGGS.AI`,
  };
}

export default async function CompetencyDetailPage({ params }: Props) {
  const resolvedParams = await params;

  const formattedName = resolvedParams.competency
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <div className="animate-fade-in">
      <CompetencyDetail competencyName={formattedName} />
    </div>
  );
}
