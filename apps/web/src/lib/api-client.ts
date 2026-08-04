import { getSession } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
) {
  const session = await getSession();
  const token = (session as any)?.accessToken || (session as any)?.user?.accessToken;

  // No token = stale/missing session → send to sign-in
  if (!token) {
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
    throw new Error("No active authentication token. Please sign in.");
  }

  // Normalize path: avoid double /api/v1 prefix
  const path = endpoint.startsWith("/api/v1")
    ? endpoint
    : `/api/v1${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    console.warn("[fetchWithAuth] 401 — token rejected by API. Redirecting to sign-in...");
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
    throw new Error("Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${response.statusText}`);
  }

  return response.json();
}
