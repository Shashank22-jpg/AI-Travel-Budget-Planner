import React from 'react';

export const Progress: React.FC<{ value: number; max?: number; className?: string; colorClass?: string }> = ({
  value,
  max = 100,
  className = '',
  colorClass = 'bg-gradient-to-r from-sky-500 to-teal-400'
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full bg-slate-800/80 rounded-full h-3 overflow-hidden border border-slate-700/50 ${className}`}>
      <div 
        className={`h-full transition-all duration-500 rounded-full ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};