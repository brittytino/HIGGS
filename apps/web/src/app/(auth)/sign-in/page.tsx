import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your HIGGS account",
};

export default function SignInPage() {
  return (
    <div className="glass-card p-8 animate-fade-in">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            H
          </div>
          <span className="text-lg font-semibold text-white">HIGGS</span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
        <p className="text-sm text-slate-400">
          Sign in to your capability genome
        </p>
      </div>

      <SignInForm />

      <p className="text-center text-sm text-slate-500 mt-6">
        No account?{" "}
        <Link
          href="/sign-up"
          className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
        >
          Build your genome →
        </Link>
      </p>
    </div>
  );
}
