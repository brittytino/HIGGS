import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { SettingsDashboard } from "@/components/settings/settings-dashboard";

export const metadata: Metadata = {
  title: "Settings | HIGGS.AI",
};

export default async function SettingsPage() {
  const session = await auth();

  return (
    <div className="animate-fade-in">
      <SettingsDashboard sessionUser={session?.user} />
    </div>
  );
}
