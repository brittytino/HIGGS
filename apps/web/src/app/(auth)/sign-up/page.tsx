import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Get Started",
  description: "Create your HIGGS capability genome account",
};

export default function SignUpPage() {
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
        <h1 className="text-2xl font-bold text-white mb-1">Build your genome</h1>
        <p className="text-sm text-slate-400">
          Select your mode to get started
        </p>
      </div>

      <SignUpForm />

      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
