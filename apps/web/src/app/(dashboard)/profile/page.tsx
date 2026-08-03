import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { ProfileDashboard } from "@/components/profile/profile-dashboard";

export const metadata: Metadata = {
  title: "Profile | HIGGS.AI",
};

export default async function ProfilePage() {
  const session = await auth();

  return (
    <div className="animate-fade-in">
      <ProfileDashboard sessionUser={session?.user} />
    </div>
  );
}
