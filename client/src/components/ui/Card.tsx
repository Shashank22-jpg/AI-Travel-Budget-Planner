import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({
  children,
  className = '',
  onClick
}) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 backdrop-blur-xl shadow-xl hover:border-slate-700/80 transition-all ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};