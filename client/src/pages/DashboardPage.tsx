import React from 'react';
import { Compass, Calendar, DollarSign, TrendingUp, Sparkles, Plus, ArrowRight, ShieldCheck, Bookmark } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';

export const DashboardPage: React.FC<{ onNavigate: (page: string, params?: any) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { savedTrips } = useTrip();
  const { format } = useCurrency();

  const totalSpent = savedTrips.reduce((acc, t) => acc + t.breakdown.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <Badge variant="purple" className="mb-2">Member Dashboard</Badge>
          <h1 className="text-3xl font-extrabold text-white">Welcome Back, {user?.name || 'Traveler'}!</h1>
          <p className="text-xs text-slate-400 mt-1">Here is an overview of your saved trips, budget insights, and quick AI actions.</p>
        </div>
        <Button variant="gradient" size="md" onClick={() => onNavigate('plan')}>
          <Plus className="w-4 h-4 mr-2" /> Plan New Trip
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Total Saved Trips</span>
            <strong className="text-2xl font-extrabold text-white">{savedTrips.length} Trips</strong>
          </div>
        </Card>

        <Card className="p-6 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Combined Total Estimated</span>
            <strong className="text-2xl font-extrabold text-emerald-400">{format(totalSpent)}</strong>
          </div>
        </Card>

        <Card className="p-6 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">AI Smart Savings Active</span>
            <strong className="text-2xl font-extrabold text-amber-400">18% Average</strong>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-white">Recent Saved Trips</h3>
            <Button variant="outline" size="sm" onClick={() => onNavigate('my-trips')}>View All</Button>
          </div>

          <div className="space-y-4">
            {savedTrips.slice(0, 3).map(t => (
              <Card key={t.id} className="p-5 border-slate-800 flex justify-between items-center hover:border-sky-500/50 cursor-pointer" onClick={() => onNavigate('trip-details', { id: t.id })}>
                <div className="flex items-center gap-4">
                  <img src={t.destinationImage} alt={t.destinationName} className="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <h4 className="font-bold text-white text-base">{t.title}</h4>
                    <p className="text-xs text-slate-400">{t.days} Days • {t.travelers} Guests • {t.startDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-sky-400 block">{format(t.breakdown.total)}</span>
                  <Badge variant="slate">{t.travelStyle}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-6 border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white">Quick Shortcuts</h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-between text-xs" onClick={() => onNavigate('destinations')}>
              <span>Explore Destination Library</span> <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" className="w-full justify-between text-xs" onClick={() => onNavigate('ai-assistant')}>
              <span>Ask AI Travel Assistant</span> <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" className="w-full justify-between text-xs" onClick={() => onNavigate('profile')}>
              <span>Account & Settings</span> <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
