"use client";

import { useState } from "react";
import { X, Plus, FileText, Check, Sparkles, Shield } from "lucide-react";

export function GenerateReportModal({
  isOpen,
  onClose,
  onGenerated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onGenerated?: (title: string, tag: string) => void;
}) {
  const [reportType, setReportType] = useState("comprehensive");
  const [reportTitle, setReportTitle] = useState("Full Capability & Growth Assessment");
  const [isGenerating, setIsGenerating] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setSuccess(true);
      if (onGenerated) {
        onGenerated(
          reportTitle,
          reportType === "comprehensive"
            ? "Comprehensive"
            : reportType === "benchmark"
            ? "Benchmark"
            : "Progress"
        );
      }
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-[#0b1022] border border-indigo-500/30 p-6 shadow-[0_0_30px_rgba(99,102,241,0.25)] space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-white">Generate New Report</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1b2345] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Report Generated Successfully!</h4>
            <p className="text-xs text-slate-400">Opening report preview...</p>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-300">Report Title</label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full bg-[#0e142a] border border-[#1e2648] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-300">Report Category Type</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "comprehensive", label: "Capability" },
                  { id: "benchmark", label: "Benchmark" },
                  { id: "progress", label: "Progress" },
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setReportType(type.id)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      reportType === type.id
                        ? "bg-violet-600/30 text-violet-300 border-violet-500/50"
                        : "bg-[#0e142a] text-slate-400 border-[#1e2648] hover:text-white"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed bg-[#0e142a] p-3 rounded-xl border border-[#1e2648]">
              ℹ️ HIGGS AI graph algorithms will synthesize all 24 connected evidence sources, 6 simulations, and benchmark scores into a PDF-exportable analysis.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white transition-all font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.35)] flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-white" />
                    <span>Synthesizing...</span>
                  </>
                ) : (
                  <span>Generate Report</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
