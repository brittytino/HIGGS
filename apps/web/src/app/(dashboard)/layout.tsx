import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { SocketToasts } from "@/components/dashboard/socket-toasts";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session || !(session as any)?.accessToken) redirect("/sign-in");

  return (
    <div className="min-h-dvh flex bg-[#060813] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1b2345] bg-[#090d1f] flex flex-col h-dvh sticky top-0 flex-shrink-0 z-30 select-none overflow-y-auto custom-scrollbar">
        <div className="p-5 space-y-6 flex-1">
          {/* Logo Brand Header */}
          <Link href="/dashboard" className="flex items-center px-1 py-1 group">
            <Image
              src="/logo.png"
              alt="HIGGS.AI"
              width={650}
              height={200}
              className="h-14 w-auto max-w-[210px] object-contain transition-transform duration-200 group-hover:scale-105"
              priority
            />
          </Link>

          {/* Dynamic Sidebar Navigation */}
          <SidebarNav />
        </div>

        {/* Bottom Sidebar Sign Out */}
        <div className="p-4 border-t border-[#1b2345]/60 bg-[#070a18]">
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 min-w-0">
        <div className="max-w-[1400px] mx-auto">{children}</div>
      </main>

      {/* Global Realtime Toast Notifications */}
      <SocketToasts />
    </div>
  );
}
