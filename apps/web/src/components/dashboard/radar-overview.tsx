"use client";

interface Dimension {
  label: string;
  score: number;
  benchmark: number;
}

const defaultDimensions: Dimension[] = [
  { label: "Technical Depth", score: 85, benchmark: 75 },
  { label: "Execution Capability", score: 88, benchmark: 78 },
  { label: "Communication", score: 75, benchmark: 70 },
  { label: "Learning Adaptability", score: 95, benchmark: 82 },
  { label: "Problem Solving", score: 92, benchmark: 80 },
  { label: "Systems Thinking", score: 78, benchmark: 72 },
  { label: "Business Thinking", score: 72, benchmark: 65 },
];

interface RadarOverviewProps {
  dimensions?: Dimension[];
  showLegend?: boolean;
}

export function RadarOverview({
  dimensions = defaultDimensions,
  showLegend = true,
}: RadarOverviewProps) {
  const size = 360;
  const center = size / 2;
  const radius = 115;
  const numAxes = dimensions.length;

  // Compute angles for each axis starting from -90 deg (top)
  const angleSlice = (Math.PI * 2) / numAxes;

  const getCoordinates = (index: number, value: number) => {
    const angle = angleSlice * index - Math.PI / 2;
    const r = (value / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y, angle };
  };

  // Concentric grid rings (levels)
  const levels = [0.25, 0.5, 0.75, 1.0];

  // Points string for user score polygon
  const userPointsStr = dimensions
    .map((d, i) => {
      const { x, y } = getCoordinates(i, d.score);
      return `${x},${y}`;
    })
    .join(" ");

  // Points string for benchmark polygon
  const benchmarkPointsStr = dimensions
    .map((d, i) => {
      const { x, y } = getCoordinates(i, d.benchmark);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center py-2">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="radar-user-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.15" />
            </linearGradient>
            <filter id="radar-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Web grid octagons */}
          {levels.map((level, lIdx) => {
            const gridPointsStr = dimensions
              .map((_, i) => {
                const { x, y } = getCoordinates(i, level * 100);
                return `${x},${y}`;
              })
              .join(" ");

            return (
              <polygon
                key={lIdx}
                points={gridPointsStr}
                fill="none"
                stroke="rgba(99, 102, 241, 0.15)"
                strokeWidth="1"
                strokeDasharray={lIdx === levels.length - 1 ? "none" : "2,2"}
              />
            );
          })}

          {/* Radial Axis Lines */}
          {dimensions.map((_, i) => {
            const { x, y } = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="rgba(99, 102, 241, 0.18)"
                strokeWidth="1"
              />
            );
          })}

          {/* Industry Benchmark Polygon */}
          <polygon
            points={benchmarkPointsStr}
            fill="none"
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth="1.5"
            strokeDasharray="3,3"
          />

          {/* User Score Polygon */}
          <polygon
            points={userPointsStr}
            fill="url(#radar-user-grad)"
            stroke="#8b5cf6"
            strokeWidth="2.5"
            filter="url(#radar-glow)"
          />

          {/* Vertex dots & score labels */}
          {dimensions.map((d, i) => {
            const { x, y } = getCoordinates(i, d.score);
            const labelPos = getCoordinates(i, 118);

            // Determine text anchor based on angle position
            const angleDeg = (angleSlice * i * 180) / Math.PI;
            let textAnchor: "start" | "middle" | "end" = "middle";
            if (angleDeg > 15 && angleDeg < 165) textAnchor = "start";
            else if (angleDeg > 195 && angleDeg < 345) textAnchor = "end";

            return (
              <g key={i}>
                {/* Vertex glow dot */}
                <circle
                  cx={x}
                  cy={y}
                  r="4.5"
                  fill="#c084fc"
                  stroke="#0f172a"
                  strokeWidth="2"
                  className="transition-transform duration-300 hover:scale-150"
                />

                {/* Score badge text near vertex */}
                <text
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="11"
                  fontWeight="700"
                  className="pointer-events-none drop-shadow-md"
                >
                  {d.score}
                </text>

                {/* Outer Axis Title Label */}
                <text
                  x={labelPos.x}
                  y={labelPos.y + 4}
                  textAnchor={textAnchor}
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontWeight="500"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend below Radar Chart */}
      {showLegend && (
        <div className="flex items-center justify-center gap-6 mt-1 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#8b5cf6] inline-block shadow-[0_0_8px_#8b5cf6]" />
            <span className="text-slate-200">You</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-slate-400 inline-block" />
            <span>Industry Benchmark</span>
          </div>
        </div>
      )}
    </div>
  );
}
