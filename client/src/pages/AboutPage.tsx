import React from 'react';
import { Compass, Sparkles, ShieldCheck, Zap, Globe, Heart } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10 animate-fade-in">
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <Badge variant="purple">About Travel Budget AI</Badge>
        <h1 className="text-4xl font-extrabold text-white">Transforming How the World Plans Travel</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Travel Budget AI was engineered to eliminate budget guesswork for travelers worldwide. By combining real-time destination dataset analytics, 12-month seasonal crowd and weather scoring, multi-transport route pricing engines, and AI-driven cost optimization, we help people explore the world without financial surprises.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">AI-Powered Optimization</h3>
          <p className="text-xs text-slate-400">Our machine learning models analyze seasonal demand spikes to highlight date windows and stay tiers that yield maximum cost savings.</p>
        </Card>

        <Card className="p-6 border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Global Currency Support</h3>
          <p className="text-xs text-slate-400">Instant real-time currency conversions across INR, USD, EUR, GBP, AED, and JPY ensure full clarity for domestic and international trips.</p>
        </Card>

        <Card className="p-6 border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Itemized Transparency</h3>
          <p className="text-xs text-slate-400">No hidden surprises. From local transit and shopping allowances to travel insurance and emergency buffers, every expense is pre-calculated.</p>
        </Card>
      </div>
    </div>
  );
};
