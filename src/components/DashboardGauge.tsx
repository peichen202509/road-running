import React from 'react';

interface DashboardGaugeProps {
  steps: number;
  target: number;
}

export const DashboardGauge: React.FC<DashboardGaugeProps> = ({ steps = 0, target = 6000 }) => {
  const ratio = Math.min(steps / target, 1);
  const radius = 50;
  const strokeWidth = 10;
  const circumference = Math.PI * radius; // Semi-circle circumference

  return (
    <div className="relative w-40 h-24 flex items-center justify-center animate-fadeIn" id="dashboard-gauge-container">
      <svg className="w-full h-full overflow-visible" viewBox="0 0 120 70">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" /> {/* Sky Blue */}
            <stop offset="50%" stopColor="#f59e0b" /> {/* Amber */}
            <stop offset="100%" stopColor="#f97316" /> {/* Bright Orange */}
          </linearGradient>
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        {/* Grey tracker base arc */}
        <path 
          d="M 10 60 A 50 50 0 0 1 110 60" 
          fill="none" 
          stroke="rgba(255,255,255,0.15)" 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
        />
        {/* Colored neon progress sweep */}
        {ratio > 0 && (
          <path 
            d="M 10 60 A 50 50 0 0 1 110 60" 
            fill="none" 
            stroke="url(#gaugeGradient)" 
            strokeWidth={strokeWidth} 
            strokeLinecap="round"
            strokeDasharray={`${ratio * circumference} ${circumference}`}
            className="transition-all duration-1000 ease-out"
            filter={ratio >= 1 ? "url(#neonGlow)" : "none"}
          />
        )}
      </svg>
      {/* Central completion stats text */}
      <div className="absolute bottom-1 text-center flex flex-col items-center">
        <span className="text-[10px] font-bold text-emerald-100/70 tracking-wider">達成率</span>
        <span className="text-2xl font-black text-white tracking-tight leading-none">
          {Math.min(Math.round((steps / target) * 100), 999)}%
        </span>
      </div>
    </div>
  );
};
