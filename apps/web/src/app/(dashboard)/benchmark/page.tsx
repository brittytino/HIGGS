import { Metadata } from "next";
import { BenchmarkChart } from "@/components/genome/benchmark-chart";

export const metadata: Metadata = {
  title: "Benchmark Compare",
};

export default function BenchmarkPage() {
  
  // Phase 3 mock data: in a real app, this would be computed dynamically by the API
  const benchmarkData = [
    { axis: "Technical Depth", userScore: 85, benchmarkScore: 90 },
    { axis: "Systems Thinking", userScore: 65, benchmarkScore: 85 },
    { axis: "Problem Solving", userScore: 92, benchmarkScore: 80 },
    { axis: "Business Thinking", userScore: 45, benchmarkScore: 70 },
    { axis: "Communication", userScore: 78, benchmarkScore: 75 },
    { axis: "Execution Capability", userScore: 88, benchmarkScore: 85 },
    { axis: "Learning Adaptability", userScore: 95, benchmarkScore: 80 },
    { axis: "Leadership Collaboration", userScore: 60, benchmarkScore: 75 },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <header className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
            Benchmark <span className="gradient-text">Compare</span>
          </h1>
          <p className="text-slate-400">
            Compare your capability genome against industry standard roles.
          </p>
        </div>
        
        <div className="flex gap-4">
          <select className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5">
            <option>Senior Full-Stack Engineer</option>
            <option>Lead Frontend Engineer</option>
            <option>Staff Backend Engineer</option>
            <option>Engineering Manager</option>
          </select>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Visualization */}
        <div className="lg:col-span-2 glass-card p-6 flex flex-col items-center justify-center relative min-h-[500px]">
          
          {/* Legend */}
          <div className="absolute top-6 right-6 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-indigo-500/20 border border-indigo-500"></div>
              <span className="text-sm text-slate-300">Your Genome</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-500/20 border border-slate-500 border-dashed"></div>
              <span className="text-sm text-slate-300">Target Benchmark</span>
            </div>
          </div>
          
          <div className="w-full max-w-md aspect-square mt-8">
            <BenchmarkChart data={benchmarkData} />
          </div>
        </div>

        {/* Gap Analysis Panel */}
        <div className="glass-card p-6 flex flex-col max-h-[600px] overflow-hidden">
          <h3 className="font-semibold text-lg text-white mb-6">Gap Analysis</h3>
          
          <div className="overflow-y-auto pr-2 space-y-6 flex-1 custom-scrollbar">
            {benchmarkData.sort((a, b) => (b.benchmarkScore - b.userScore) - (a.benchmarkScore - a.userScore)).map((item) => {
              const gap = item.benchmarkScore - item.userScore;
              const isSurpassing = gap < 0;
              
              return (
                <div key={item.axis} className="space-y-2">
                  <div className="flex justify-between items-end text-sm">
                    <span className="text-slate-200 font-medium">
                      {item.axis}
                    </span>
                    <span className={`font-mono ${isSurpassing ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isSurpassing ? '+' : '-'}{Math.abs(gap)} pts
                    </span>
                  </div>
                  
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden relative">
                    {/* Background target */}
                    <div 
                      className="absolute top-0 left-0 h-full bg-slate-600 transition-all duration-1000 ease-out"
                      style={{ width: `${item.benchmarkScore}%` }}
                    />
                    {/* User score overlay */}
                    <div 
                      className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out ${isSurpassing ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${item.userScore}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
