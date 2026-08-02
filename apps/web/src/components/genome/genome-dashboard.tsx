"use client";

import { useState } from "react";
import { RadarChart } from "./radar-chart";

export function GenomeDashboard({ genome }: { genome: any }) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Visualization */}
      <div className="lg:col-span-2 glass-card p-6 flex flex-col items-center justify-center relative min-h-[500px]">
        <div className="absolute top-4 left-6 flex items-center gap-2">
          <span className="badge badge-success bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
            v{genome?.version || 1}
          </span>
          {genome?.isStub && (
            <span className="badge bg-amber-500/10 text-amber-400 border-amber-500/20">
              Phase 1 Stub
            </span>
          )}
        </div>
        
        <div className="w-full max-w-md aspect-square mt-8">
          <RadarChart 
            data={genome?.competencies || []} 
            onNodeClick={(node) => setSelectedNode(node)}
          />
        </div>
        
        <div className="mt-8 flex gap-6 text-sm">
          <div className="flex flex-col items-center">
            <span className="text-slate-400">Overall Confidence</span>
            <span className="text-xl font-mono text-indigo-400">
              {Math.round((genome?.overallConfidence || 0) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Breakdown or Drilldown Panel */}
      <div className="glass-card p-6 flex flex-col max-h-[600px] overflow-hidden transition-all">
        {selectedNode ? (
          <div className="flex flex-col h-full animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg text-white">
                {selectedNode.replace("_", " ")}
              </h3>
              <button 
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="text-sm text-slate-400 mb-6">
              This competency is inferred from the underlying skill nodes mapped in the knowledge graph.
            </div>

            <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <div className="text-xs text-indigo-400 mb-1">Inferred Skill</div>
                <div className="font-medium text-slate-200">React.js Architecture</div>
                <div className="text-xs text-slate-500 mt-1">Source: GitHub</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <div className="text-xs text-indigo-400 mb-1">Inferred Skill</div>
                <div className="font-medium text-slate-200">System Design</div>
                <div className="text-xs text-slate-500 mt-1">Source: Project Doc</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <div className="text-xs text-indigo-400 mb-1">Inferred Skill</div>
                <div className="font-medium text-slate-200">TypeScript</div>
                <div className="text-xs text-slate-500 mt-1">Source: GitHub</div>
              </div>
            </div>
            
            <button className="mt-4 btn-secondary w-full text-xs py-2">
              View Evidence Graph (Phase 3)
            </button>
          </div>
        ) : (
          <div className="flex flex-col h-full animate-fade-in">
            <h3 className="font-semibold text-lg text-white mb-6">Competency Vectors</h3>
            
            <div className="overflow-y-auto pr-2 space-y-6 flex-1 custom-scrollbar">
              {genome?.competencies.map((comp: any) => (
                <div 
                  key={comp.competencyName} 
                  className="space-y-2 cursor-pointer group"
                  onClick={() => setSelectedNode(comp.competencyName)}
                >
                  <div className="flex justify-between items-end text-sm">
                    <span className="text-slate-200 font-medium group-hover:text-indigo-300 transition-colors">
                      {comp.competencyName.replace("_", " ")}
                    </span>
                    <span className="font-mono text-indigo-300">
                      {comp.gnnScore}
                    </span>
                  </div>
                  
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden relative">
                    <div 
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-1000 ease-out"
                      style={{ width: `${comp.gnnScore}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Conf: {Math.round(comp.confidenceInterval * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
