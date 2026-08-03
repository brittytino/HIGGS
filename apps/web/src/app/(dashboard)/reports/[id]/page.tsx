import { Metadata } from "next";
import { ReportViewer } from "@/components/reports/report-viewer";

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    download?: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  return {
    title: `Complete Capability Report (${resolvedParams.id}) | HIGGS.AI`,
  };
}

export default async function ReportDetailPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  return (
    <div className="animate-fade-in">
      <ReportViewer
        reportId={resolvedParams.id}
        autoPrint={resolvedSearchParams.download === "true"}
      />
    </div>
  );
}
