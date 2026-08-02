"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Lock, User, Building } from "lucide-react";
import { signIn } from "next-auth/react";

type Mode = "STUDENT" | "COMPANY" | "INSTITUTION_ADMIN";

export function SignUpForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("STUDENT");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      name: formData.get("name") as string,
      mode: mode,
      orgName: formData.get("orgName") as string | undefined,
    };

    try {
      // Create user via API
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to register");
      }

      // Automatically sign in after registration
      const signInRes = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (signInRes?.error) {
        setError("Account created, but auto-login failed.");
        setIsLoading(false);
      } else {
        router.push("/genome");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-md animate-fade-in">
          {error}
        </div>
      )}

      {/* Mode Selection */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          type="button"
          onClick={() => setMode("STUDENT")}
          className={`p-3 border rounded-lg text-sm font-medium transition-all flex flex-col items-center gap-2 ${
            mode === "STUDENT"
              ? "border-indigo-500 bg-indigo-500/10 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
              : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:bg-slate-800"
          }`}
        >
          <User className="h-5 w-5" />
          Individual / Student
        </button>
        <button
          type="button"
          onClick={() => setMode("COMPANY")}
          className={`p-3 border rounded-lg text-sm font-medium transition-all flex flex-col items-center gap-2 ${
            mode === "COMPANY"
              ? "border-indigo-500 bg-indigo-500/10 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
              : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:bg-slate-800"
          }`}
        >
          <Building className="h-5 w-5" />
          Company / Admin
        </button>
      </div>

      <div className="space-y-4">
        {mode === "COMPANY" && (
          <div className="relative animate-fade-in">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Building className="h-5 w-5 text-slate-500" />
            </div>
            <input
              name="orgName"
              type="text"
              placeholder="Organization Name"
              required={mode === "COMPANY"}
              className="helix-input pl-10"
              disabled={isLoading}
            />
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-slate-500" />
          </div>
          <input
            name="name"
            type="text"
            placeholder="Full Name"
            required
            className="helix-input pl-10"
            disabled={isLoading}
          />
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-slate-500" />
          </div>
          <input
            name="email"
            type="email"
            placeholder="name@example.com"
            required
            className="helix-input pl-10"
            disabled={isLoading}
          />
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-slate-500" />
          </div>
          <input
            name="password"
            type="password"
            placeholder="Create password (min 8 chars)"
            required
            minLength={8}
            className="helix-input pl-10"
            disabled={isLoading}
          />
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary w-full mt-2"
        disabled={isLoading}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Create Account
      </button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-[#0b1021] text-slate-400">Or sign up with</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => signIn("github", { callbackUrl: "/genome" })}
        className="btn-ghost w-full"
        disabled={isLoading}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 mr-2 fill-current">
          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.113.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        </svg>
        GitHub
      </button>
    </form>
  );
}
