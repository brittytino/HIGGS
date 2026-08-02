"use client";

import { useState, useRef } from "react";
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function UploadZone({ sessionToken }: { sessionToken?: string }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFile(file: File) {
    if (!file) return;
    setIsUploading(true);
    setStatus(null);

    try {
      // 1. Get Cloudinary Signature from NestJS
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const sigRes = await fetch(`${API_URL}/api/v1/evidence/upload-signature`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      if (!sigRes.ok) throw new Error("Failed to get upload signature");
      const { timestamp, signature, apiKey, cloudName } = await sigRes.json();

      // 2. Upload directly to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp.toString());
      formData.append("signature", signature);
      formData.append("folder", "helix_evidence");

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) throw new Error("Cloudinary upload failed");
      const cloudData = await uploadRes.json();

      // 3. Register evidence in NestJS & Queue for Extraction
      const evidenceRes = await fetch(`${API_URL}/api/v1/evidence`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          sourceType: "CLOUDINARY_FILE",
          cloudinaryId: cloudData.public_id,
          metadata: {
            originalName: file.name,
            size: file.size,
            format: cloudData.format,
            url: cloudData.secure_url,
          },
        }),
      });

      if (!evidenceRes.ok) throw new Error("Failed to queue evidence");

      setStatus({ type: "success", msg: "File uploaded and queued for AI extraction." });
      
      // Auto clear success message after 5 seconds
      setTimeout(() => {
        setStatus(null);
        router.refresh();
      }, 5000);

    } catch (err: any) {
      console.error(err);
      setStatus({ type: "error", msg: err.message || "Upload failed." });
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <h3 className="font-semibold text-lg text-white mb-4">Manual Upload</h3>
      
      <div
        className={`upload-zone flex-1 flex flex-col items-center justify-center relative ${
          isDragging ? "dragging" : ""
        } ${isUploading ? "opacity-50 pointer-events-none" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          accept=".pdf,.doc,.docx,.txt,image/*"
        />

        {isUploading ? (
          <div className="flex flex-col items-center text-indigo-400">
            <Loader2 className="h-10 w-10 animate-spin mb-4" />
            <p className="font-medium">Uploading securely...</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)] group-hover:scale-110 transition-transform">
              <UploadCloud className="h-8 w-8" />
            </div>
            <p className="text-white font-medium mb-1">Click or drag & drop to upload</p>
            <p className="text-xs text-slate-500">PDF, DOCX, TXT, PNG, JPG (max. 10MB)</p>
          </>
        )}
      </div>

      {status && (
        <div className={`mt-4 p-3 rounded-md flex items-center gap-2 text-sm animate-fade-in ${
          status.type === "success" 
            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
            : "bg-red-500/10 border border-red-500/20 text-red-400"
        }`}>
          {status.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {status.msg}
        </div>
      )}
    </div>
  );
}
