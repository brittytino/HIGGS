"use client";

interface DonutItem {
  label: string;
  count: number;
  color: string;
}

const defaultData: DonutItem[] = [
  { label: "GitHub Repos", count: 8, color: "#8b5cf6" },
  { label: "Documents", count: 6, color: "#3b82f6" },
  { label: "Certificates", count: 5, color: "#06b6d4" },
  { label: "Simulations", count: 4, color: "#f59e0b" },
  { label: "Experience", count: 5, color: "#ec4899" },
];

interface EvidenceDonutProps {
  data?: DonutItem[];
  compact?: boolean;
  showLegend?: boolean;
}

export function EvidenceDonut({
  data = defaultData,
  compact = false,
  showLegend = true,
}: EvidenceDonutProps) {
  const total = data.reduce((acc, item) => acc + item.count, 0);

  const radius = 64;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  // Start offset of each segment, computed up front so render stays pure.
  const startPercents = data.reduce<number[]>((acc, item, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + data[i - 1].count / total);
    return acc;
  }, []);

  if (compact || !showLegend) {
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="rgba(30, 42, 74, 0.4)"
            strokeWidth={strokeWidth}
          />
          {data.map((item, idx) => {
            const percent = item.count / total;
            const strokeDasharray = `${percent * circumference} ${circumference}`;
            const strokeDashoffset = -startPercents[idx] * circumference;

            return (
              <circle
                key={idx}
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            );
          })}
        </svg>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-sm font-extrabold text-white leading-none">{total}</span>
          <span className="text-[8px] font-semibold text-slate-400 uppercase tracking-tight">Sources</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
      {/* SVG Donut */}
      <div className="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="rgba(30, 42, 74, 0.4)"
            strokeWidth={strokeWidth}
          />
          {data.map((item, idx) => {
            const percent = item.count / total;
            const strokeDasharray = `${percent * circumference} ${circumference}`;
            const strokeDashoffset = -startPercents[idx] * circumference;

            return (
              <circle
                key={idx}
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out hover:opacity-80"
              />
            );
          })}
        </svg>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-3xl font-extrabold text-white tracking-tight">{total}</span>
          <span className="text-[11px] font-medium text-slate-400">Total Sources</span>
        </div>
      </div>

      {/* Legend list */}
      <div className="flex-1 space-y-2.5 w-full">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}80` }}
              />
              <span className="text-slate-300 font-medium">{item.label}</span>
            </div>
            <span className="font-bold text-white pl-2">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
