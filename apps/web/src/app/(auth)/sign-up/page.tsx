import type { Metadata } from "next";
import Image from "next/image";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { Cpu, ShieldCheck, TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Get Started - Higgs.Ai",
  description: "Create your HIGGS capability genome account",
};

export default function SignUpPage() {
  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-4">
      {/* ─── LEFT HERO SECTION ────────────────────────────────────────────── */}
      <div className="lg:col-span-7 flex flex-col justify-center pr-0 lg:pr-6 space-y-10">
        
        {/* Brand Logo Image */}
        <div className="flex items-center gap-4">
          <Image
            src="/logo.png"
            alt="HIGGS.AI Logo"
            width={650}
            height={200}
            className="h-16 sm:h-20 w-auto max-w-[320px] object-contain drop-shadow-[0_0_25px_rgba(139,92,246,0.35)]"
            priority
          />
        </div>

        {/* Headline & Subtitle */}
        <div className="space-y-4 max-w-xl">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
            AI-Powered Workforce Intelligence
          </h1>
          <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-1">
            <p>Build your dynamic Capability Genome.</p>
            <p className="text-slate-400">
              Unlock verified insights and accelerate your future.
            </p>
          </div>
        </div>

        {/* 3 Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          {/* Card 1 */}
          <div className="p-4 rounded-xl bg-[#0a0d24]/60 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between space-y-3 hover:border-purple-500/30 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white mb-1">
                Capability Genome
              </h3>
              <p className="text-[11px] text-slate-400 leading-normal">
                Dynamic AI model of your real-world skills
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-4 rounded-xl bg-[#0a0d24]/60 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between space-y-3 hover:border-indigo-500/30 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white mb-1">
                Evidence Driven
              </h3>
              <p className="text-[11px] text-slate-400 leading-normal">
                Built from verified, multi-source evidence
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-4 rounded-xl bg-[#0a0d24]/60 border border-slate-800/80 backdrop-blur-md flex flex-col justify-between space-y-3 hover:border-cyan-500/30 transition-colors group">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white mb-1">
                Industry Benchmark
              </h3>
              <p className="text-[11px] text-slate-400 leading-normal">
                Compare against real role standards
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* ─── RIGHT SIGN-UP GLASS CARD ────────────────────────────────────── */}
      <div className="lg:col-span-5 flex justify-center lg:justify-end">
        <div className="w-full max-w-[440px] bg-[#0c0f27]/75 backdrop-blur-xl border border-purple-500/20 shadow-[0_0_50px_rgba(99,102,241,0.15)] rounded-2xl p-7 sm:p-9 relative overflow-hidden">
          {/* Top corner subtle glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
