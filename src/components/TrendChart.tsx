import React, { useState, useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { StepRecord } from '../types';

interface TrendChartProps {
  stepRecords: StepRecord;
  targetSteps: number;
  chartRange: number;
}

interface PointData {
  x: number;
  y: number;
  steps: number;
  date: string;
  index: number;
}

export const TrendChart: React.FC<TrendChartProps> = ({ stepRecords, targetSteps, chartRange }) => {
  const [hoveredPoint, setHoveredPoint] = useState<PointData | null>(null);

  const chartData = useMemo(() => {
    const sortedDates = Object.keys(stepRecords)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-chartRange);

    if (sortedDates.length === 0) return null;

    const padding = 40;
    const width = 500;
    const height = 180;
    const maxSteps = Math.max(...sortedDates.map(d => stepRecords[d]), targetSteps, 12000);
    const minSteps = 0;

    const points: PointData[] = sortedDates.map((date, index) => {
      const steps = stepRecords[date];
      const x = padding + (index * (width - padding * 2) / Math.max(sortedDates.length - 1, 1));
      const y = height - padding - ((steps - minSteps) * (height - padding * 2) / (maxSteps - minSteps));
      return { x, y, steps, date, index };
    });

    return { points, maxSteps, minSteps, width, height, padding, sortedDates };
  }, [stepRecords, targetSteps, chartRange]);

  if (!chartData || chartData.points.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400 dark:text-zinc-500 flex flex-col items-center justify-center gap-2 border border-slate-100 dark:border-zinc-800 rounded-xl bg-slate-50/50 dark:bg-zinc-950/20" id="trend-chart-empty">
        <TrendingUp className="w-8 h-8 opacity-50" />
        <span className="text-xs font-bold">目前無歷史資料，趕緊記錄你的第一天步數吧！</span>
      </div>
    );
  }

  const { points, maxSteps, minSteps, width, height, padding } = chartData;

  // Calculate coordinates of target target line
  const yTarget = height - padding - ((targetSteps - minSteps) * (height - padding * 2) / (maxSteps - minSteps));

  return (
    <div className="relative animate-fadeIn w-full" id="trend-chart-container">
      <svg 
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto bg-slate-50/50 dark:bg-zinc-950/30 rounded-xl border border-slate-100 dark:border-zinc-900 overflow-visible"
      >
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Target baseline dash indicator */}
        <g>
          <line 
            x1={padding} 
            y1={yTarget} 
            x2={width - padding} 
            y2={yTarget} 
            stroke="#e67e22" 
            strokeWidth="1.5" 
            strokeDasharray="4 4" 
          />
          <text 
            x={width - padding - 65} 
            y={yTarget - 5} 
            fill="#e67e22" 
            fontSize="8" 
            fontWeight="bold"
            className="select-none font-sans"
          >
            目標: {targetSteps.toLocaleString()}
          </text>
        </g>

        {/* Background grid dividers */}
        {[0, 1, 2, 3].map((idx) => {
          const y = padding + (idx * (height - padding * 2) / 3);
          return (
            <line 
              key={idx} 
              x1={padding} 
              y1={y} 
              x2={width - padding} 
              y2={y} 
              stroke="#e2e8f0" 
              className="stroke-slate-200/50 dark:stroke-zinc-800/40" 
              strokeWidth="0.5" 
            />
          );
        })}

        {/* Gradient fill area under the line curve */}
        {points.length > 1 && (
          <path 
            d={`M ${points[0].x} ${height - padding} ${points.map(p => `L ${p.x} ${p.y}`).join(' ')} L ${points[points.length - 1].x} ${height - padding} Z`}
            fill="url(#areaGradient)"
          />
        )}

        {/* Bold line trend curve */}
        {points.length > 1 && (
          <path 
            d={points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} 
            fill="none" 
            stroke="#10b981" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        )}

        {/* Plot nodes representing logged steps on those dates */}
        {points.map((p, i) => (
          <circle 
            key={i} 
            cx={p.x} 
            cy={p.y} 
            r={hoveredPoint?.index === i ? "7" : "5"} 
            fill={p.steps >= targetSteps ? "#f1c40f" : "#10b981"} 
            stroke="#fff" 
            strokeWidth="2" 
            className="cursor-pointer transition-all duration-150"
            onMouseEnter={() => setHoveredPoint(p)} 
            onMouseLeave={() => setHoveredPoint(null)}
          />
        ))}

        {/* Date labels mapped onto X-axis */}
        {points.map((p, i) => {
          const step = Math.ceil(points.length / 7);
          if (chartRange === 30 && i % step !== 0 && i !== points.length - 1) return null;
          return (
            <text 
              key={i} 
              x={p.x} 
              y={height - 15} 
              textAnchor="middle" 
              fill="#94a3b8" 
              fontSize="9" 
              fontWeight="bold"
              className="select-none font-mono"
            >
              {p.date.slice(5)}
            </text>
          );
        })}
      </svg>

      {/* Floating interactive dynamic tooltips */}
      {hoveredPoint && (
        <div 
          className="absolute bg-slate-900/95 dark:bg-zinc-950/95 text-white text-xs rounded-xl p-2.5 flex flex-col gap-1 shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full z-40 transition-all border border-slate-700/30"
          style={{ 
            left: `${(hoveredPoint.x / width) * 100}%`, 
            top: `${(hoveredPoint.y / height) * 100 - 8}%` 
          }}
        >
          <span className="font-bold border-b border-white/10 pb-0.5 mb-0.5 block">{hoveredPoint.date}</span>
          <span className="text-emerald-400 font-extrabold text-sm">{hoveredPoint.steps.toLocaleString()} 步</span>
          {hoveredPoint.steps >= targetSteps ? (
            <span className="text-yellow-400 text-[10px] font-black tracking-wide flex items-center gap-0.5">👑 任務達成！</span>
          ) : (
            <span className="text-slate-400 text-[10px] block">還差 {(targetSteps - hoveredPoint.steps).toLocaleString()} 步</span>
          )}
        </div>
      )}
    </div>
  );
};
