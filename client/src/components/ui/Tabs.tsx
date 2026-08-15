import React from 'react';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export const Tabs: React.FC<{ tabs: TabItem[]; activeTab: string; onChange: (id: string) => void }> = ({
  tabs,
  activeTab,
  onChange
}) => {
  return (
    <div className="flex bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 overflow-x-auto gap-1">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
            activeTab === tab.id
              ? 'bg-sky-500 text-slate-950 font-semibold shadow-md shadow-sky-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};