import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id?: string;
  title: string;
  content: string;
}

export interface AccordionProps {
  items: AccordionItem[];
}

export const Accordion: React.FC<AccordionProps> = ({ items }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.id || index}
            className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden transition-colors"
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full p-5 text-left flex justify-between items-center text-sm font-bold text-white hover:bg-slate-900/50"
            >
              <span>{item.title}</span>
              <ChevronDown className={`w-4 h-4 text-sky-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
              <div className="p-5 pt-0 text-xs text-slate-400 leading-relaxed border-t border-slate-900 mt-1">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};