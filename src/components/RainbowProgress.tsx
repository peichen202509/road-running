import React from 'react';

interface RainbowProgressProps {
  steps: number;
  target: number;
}

export const RainbowProgress: React.FC<RainbowProgressProps> = ({ steps = 0, target = 6000 }) => {
  const ratio = Math.min(steps / target, 1);
  
  // Concentric arc radius configuration
  const radius1 = 15; // Outer ring
  const radius2 = 11; // Middle ring
  const radius3 = 7;  // Inner ring

  const strokeWidth = 2.5;

  const getCircumference = (r: number) => 2 * Math.PI * r;

  return (
    <svg className="w-12 h-10 -mb-2 overflow-visible" viewBox="0 0 40 30" id="rainbow-progress-svg">
      <defs>
        <circle id="bg1" cx="20" cy="18" r={radius1} fill="none" strokeWidth={strokeWidth} strokeDasharray={`${getCircumference(radius1) / 2} ${getCircumference(radius1) / 2}`} strokeLinecap="round" transform="rotate(-180 20 18)" />
        <circle id="bg2" cx="20" cy="18" r={radius2} fill="none" strokeWidth={strokeWidth} strokeDasharray={`${getCircumference(radius2) / 2} ${getCircumference(radius2) / 2}`} strokeLinecap="round" transform="rotate(-180 20 18)" />
        <circle id="bg3" cx="20" cy="18" r={radius3} fill="none" strokeWidth={strokeWidth} strokeDasharray={`${getCircumference(radius3) / 2} ${getCircumference(radius3) / 2}`} strokeLinecap="round" transform="rotate(-180 20 18)" />
      </defs>
      
      {/* Background tracks */}
      <use href="#bg1" className="stroke-slate-100 dark:stroke-zinc-800" />
      <use href="#bg2" className="stroke-slate-100 dark:stroke-zinc-800" />
      <use href="#bg3" className="stroke-slate-100 dark:stroke-zinc-800" />

      {/* Outer ring (Orange) */}
      {ratio > 0 && (
        <circle 
          cx="20" cy="18" r={radius1} fill="none" stroke="#f97316" strokeWidth={strokeWidth}
          strokeDasharray={`${(ratio * getCircumference(radius1)) / 2} ${getCircumference(radius1)}`}
          strokeLinecap="round" transform="rotate(-180 20 18)" 
        />
      )}

      {/* Middle ring (Yellow/Amber) */}
      {steps > target * 0.1 && (
        <circle 
          cx="20" cy="18" r={radius2} fill="none" stroke="#f59e0b" strokeWidth={strokeWidth}
          strokeDasharray={`${(Math.min(ratio * 1.1, 1) * getCircumference(radius2)) / 2} ${getCircumference(radius2)}`}
          strokeLinecap="round" transform="rotate(-180 20 18)" 
        />
      )}

      {/* Inner ring (Sky blue) */}
      {steps > target * 0.4 && (
        <circle 
          cx="20" cy="18" r={radius3} fill="none" stroke="#38bdf8" strokeWidth={strokeWidth}
          strokeDasharray={`${(Math.min(ratio * 1.3, 1) * getCircumference(radius3)) / 2} ${getCircumference(radius3)}`}
          strokeLinecap="round" transform="rotate(-180 20 18)" 
        />
      )}
    </svg>
  );
};
