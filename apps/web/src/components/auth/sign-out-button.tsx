"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-400 transition-colors w-full p-2 rounded-md hover:bg-red-400/10"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </button>
  );
}
