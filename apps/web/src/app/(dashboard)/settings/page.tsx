import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { Github, Save } from "lucide-react";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const session = await auth();

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Account <span className="gradient-text">Settings</span>
        </h1>
        <p className="text-slate-400">
          Manage your integrations and profile preferences.
        </p>
      </header>

      <div className="glass-card p-6">
        <h3 className="font-semibold text-lg text-white mb-4 border-b border-indigo-500/10 pb-2">
          Profile Details
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Name</label>
            <input 
              type="text" 
              className="helix-input opacity-70" 
              defaultValue={session?.user?.name || ""} 
              disabled 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
            <input 
              type="email" 
              className="helix-input opacity-70" 
              defaultValue={session?.user?.email || ""} 
              disabled 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Account Mode</label>
            <div className="badge badge-primary">
              {(session as any)?.user?.mode || "Unknown"}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-semibold text-lg text-white mb-4 border-b border-indigo-500/10 pb-2 flex items-center gap-2">
          <Github className="h-5 w-5 text-indigo-400" />
          GitHub Integration
        </h3>
        
        <p className="text-sm text-slate-400 mb-6">
          Connect your GitHub account to automatically ingest public repositories, PRs, and commit histories into your capability genome.
        </p>

        <a 
          href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api/v1/github/connect-url`}
          className="btn-ghost"
        >
          <Github className="h-4 w-4" />
          Connect GitHub
        </a>
      </div>
    </div>
  );
}
