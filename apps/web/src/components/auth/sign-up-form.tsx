"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Mail, Lock, User, Building, Eye, EyeOff } from "lucide-react";
import { signIn } from "next-auth/react";

type Mode = "STUDENT" | "COMPANY" | "INSTITUTION_ADMIN";

export function SignUpForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("STUDENT");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = (formData.get("email") as string).toLowerCase().trim();
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const orgName = formData.get("orgName") as string | undefined;

    const data = {
      email,
      password,
      name,
      mode,
      orgName,
    };

    try {
      // Create user via API
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        let errorMessage = "Failed to register";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = `Server error (${res.status}): Please check backend service.`;
        }
        throw new Error(errorMessage);
      }

      // Automatically sign in after registration
      let signInRes: any;
      try {
        signInRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });
      } catch (signInErr: any) {
        // NextAuth v5 might throw on credentials or redirect
        signInRes = { error: signInErr?.message || "signIn_exception" };
      }

      if (signInRes?.error) {
        // Fallback retry if token generation in backend had a millisecond race
        await new Promise((r) => setTimeout(r, 300));
        const retryRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        }).catch(() => null);

        if (!retryRes || (retryRes as any).error) {
          setError("Account created successfully. Please sign in with your credentials.");
          setIsLoading(false);
          return;
        }
      }

      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setIsLoading(false);
    }

  }

  return (
    <div className="w-full">
      {/* Header inside card */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white tracking-tight mb-1.5">
          Build your genome
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Create an account to start your workforce intelligence profile
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Mode Selection */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Account Type
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setMode("STUDENT")}
              className={`p-2.5 border rounded-xl text-xs font-medium transition-all flex flex-col items-center gap-1.5 ${
                mode === "STUDENT"
                  ? "border-indigo-500 bg-indigo-500/15 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                  : "border-slate-800 bg-[#090b1c]/60 text-slate-400 hover:border-slate-700 hover:bg-slate-800/50"
              }`}
            >
              <User className="h-4 w-4 text-purple-400" />
              Individual / Student
            </button>
            <button
              type="button"
              onClick={() => setMode("COMPANY")}
              className={`p-2.5 border rounded-xl text-xs font-medium transition-all flex flex-col items-center gap-1.5 ${
                mode === "COMPANY"
                  ? "border-indigo-500 bg-indigo-500/15 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                  : "border-slate-800 bg-[#090b1c]/60 text-slate-400 hover:border-slate-700 hover:bg-slate-800/50"
              }`}
            >
              <Building className="h-4 w-4 text-indigo-400" />
              Company / Admin
            </button>
          </div>
        </div>

        {mode === "COMPANY" && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Organization Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Building className="h-4 w-4" />
              </div>
              <input
                name="orgName"
                type="text"
                placeholder="Acme Corp"
                required={mode === "COMPANY"}
                className="w-full bg-[#090b1c]/90 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 pl-10 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-all"
                disabled={isLoading}
              />
            </div>
          </div>
        )}

        {/* Full Name */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <User className="h-4 w-4" />
            </div>
            <input
              name="name"
              type="text"
              placeholder="John Doe"
              required
              className="w-full bg-[#090b1c]/90 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 pl-10 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-all"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Email address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Mail className="h-4 w-4" />
            </div>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className="w-full bg-[#090b1c]/90 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 pl-10 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-all"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Lock className="h-4 w-4" />
            </div>
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create password (min 8 chars)"
              required
              minLength={8}
              className="w-full bg-[#090b1c]/90 border border-slate-700/60 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-all"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-gradient-to-r from-[#5b51ea] via-[#7c3aed] to-[#9333ea] hover:opacity-95 active:scale-[0.99] text-white font-medium py-3 rounded-xl shadow-[0_4px_25px_rgba(124,58,237,0.35)] flex items-center justify-center gap-2 transition-all duration-200"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create Account
        </button>

        {/* Divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-3 bg-[#0c0f27] text-slate-400 font-normal">
              or continue with
            </span>
          </div>
        </div>

        {/* Continue with GitHub */}
        <button
          type="button"
          onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
          disabled={isLoading}
          className="w-full bg-[#090b1c]/80 hover:bg-[#121633] border border-slate-700/60 text-slate-200 text-sm font-medium py-2.5 rounded-xl flex items-center justify-center gap-3 transition-all duration-200"
        >
          <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.113.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
          </svg>
          Continue with GitHub
        </button>
      </form>

      {/* Footer Text */}
      <div className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-purple-400 hover:text-purple-300 font-medium transition-colors ml-1"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

