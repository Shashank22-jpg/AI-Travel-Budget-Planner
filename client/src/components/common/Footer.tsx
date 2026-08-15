import React from 'react';
import { Compass, Heart, ShieldCheck, Zap, Globe } from 'lucide-react';

export const Footer: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 py-16 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-slate-950 font-bold">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-white">Travel Budget AI</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your AI-powered travel planning and budget optimization platform. Pick ideal travel dates, compare transportation, and maximize savings.
          </p>
          <div className="flex items-center gap-4 text-slate-400 text-xs">
            <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-sky-400" /> AI Powered</span>
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Secure</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Platform</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigate('home')} className="hover:text-sky-400">Home</button></li>
            <li><button onClick={() => onNavigate('plan')} className="hover:text-sky-400 font-semibold text-sky-400">Plan My Trip</button></li>
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Destinations Explorer</button></li>
            <li><button onClick={() => onNavigate('my-trips')} className="hover:text-sky-400">Saved Trips</button></li>
            <li><button onClick={() => onNavigate('dashboard')} className="hover:text-sky-400">Analytics Dashboard</button></li>
          </ul>
        </div>

        {/* Intelligence */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Tools & AI</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigate('ai-assistant')} className="hover:text-sky-400">AI Travel Assistant</button></li>
            <li><button onClick={() => onNavigate('plan')} className="hover:text-sky-400">Best Travel Dates Finder</button></li>
            <li><button onClick={() => onNavigate('plan')} className="hover:text-sky-400">Transport Price Matrix</button></li>
            <li><button onClick={() => onNavigate('about')} className="hover:text-sky-400">About Algorithm</button></li>
            <li><button onClick={() => onNavigate('faq')} className="hover:text-sky-400">Help & FAQ</button></li>
          </ul>
        </div>

        {/* Popular Destinations */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Top Destinations</h4>
          <ul className="space-y-2.5 text-xs">
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Manali Travel Budget</button></li>
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Goa Trip Cost Estimator</button></li>
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Kerala Backwaters Guide</button></li>
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Dubai Travel Planner</button></li>
            <li><button onClick={() => onNavigate('destinations')} className="hover:text-sky-400">Singapore Trip Optimizer</button></li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 Travel Budget AI. Built with precision for smart travelers worldwide.</p>
        <div className="flex items-center gap-6 mt-4 sm:mt-0">
          <button onClick={() => onNavigate('faq')} className="hover:text-slate-400">Privacy Policy</button>
          <button onClick={() => onNavigate('faq')} className="hover:text-slate-400">Terms of Service</button>
          <button onClick={() => onNavigate('faq')} className="hover:text-slate-400">Support</button>
        </div>
      </div>
    </footer>
  );
};