import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Network, UploadCloud, Activity, Settings, LogOut } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { RealtimeIndicator } from "@/components/dashboard/realtime-indicator";
import { SocketToasts } from "@/components/dashboard/socket-toasts";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/sign-in");

  return (
    <div className="min-h-dvh flex bg-[#030712]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-indigo-500/10 bg-[#0a0f1e]/80 backdrop-blur-xl flex flex-col h-dvh sticky top-0">
        <div className="p-6">
          <div className="inline-flex items-center gap-2 mb-8">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              H
            </div>
            <span className="text-xl font-bold text-white tracking-tight">HIGGS</span>
          </div>

          <nav className="space-y-1.5">
            <Link href="/genome" className="sidebar-nav-item active">
              <Network className="h-4 w-4" />
              Capability Genome
            </Link>
            <Link href="/evidence" className="sidebar-nav-item">
              <UploadCloud className="h-4 w-4" />
              Evidence Center
            </Link>
            <Link href="/benchmark" className="sidebar-nav-item">
              <Activity className="h-4 w-4" />
              Benchmark Compare
            </Link>
            <Link href="/settings" className="sidebar-nav-item">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <RealtimeIndicator />
          <div className="pt-4 border-t border-indigo-500/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                {(session.user?.name || "U")[0].toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white truncate max-w-[120px]">
                  {session.user?.name}
                </span>
                <span className="text-xs text-slate-500 capitalize">
                  {(session as any).user?.mode?.toLowerCase() || "Student"}
                </span>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Global Notifications */}
      <SocketToasts />
    </div>
  );
}
