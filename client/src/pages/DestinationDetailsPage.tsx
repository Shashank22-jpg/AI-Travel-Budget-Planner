import React from 'react';
import { MapPin, Calendar, Sun, Users, DollarSign, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';

export const DestinationDetailsPage: React.FC<{ id?: string; onNavigate: (page: string) => void }> = ({ id, onNavigate }) => {
  const { format } = useCurrency();
  const { updateWizardState } = useTrip();

  const dest = POPULAR_DESTINATIONS.find(d => d.id === id) || POPULAR_DESTINATIONS[0];

  const handlePlanWithDest = () => {
    updateWizardState({
      destination: dest,
      nightlyHotelRate: dest.averageHotelCost,
      selectedActivities: [dest.activities[0]]
    });
    onNavigate('plan');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <Button variant="outline" size="sm" onClick={() => onNavigate('destinations')}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Destination Library
      </Button>

      <div className="relative rounded-3xl overflow-hidden border border-slate-800 h-80">
        <img src={dest.image} alt={dest.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
          <div>
            <Badge variant="purple" className="mb-2">{dest.type} Destination</Badge>
            <h1 className="text-4xl font-extrabold text-white">{dest.name}, {dest.country}</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">{dest.description}</p>
          </div>
          <Button variant="gradient" size="lg" onClick={handlePlanWithDest}>
            <Sparkles className="w-5 h-5 mr-2" /> Plan Trip Here
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 block">Peak Travel Season</span>
          <strong className="text-lg font-bold text-sky-400">{dest.peakSeason}</strong>
        </Card>
        <Card className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 block">Average Daily Budget</span>
          <strong className="text-lg font-bold text-emerald-400">{format(dest.averageDailyCost)}</strong>
        </Card>
        <Card className="p-6 border-slate-800 space-y-2">
          <span className="text-xs text-slate-400 block">Average Nightly Hotel</span>
          <strong className="text-lg font-bold text-purple-400">{format(dest.averageHotelCost)} / night</strong>
        </Card>
      </div>

      <Card className="p-6 border-slate-800 space-y-4">
        <h3 className="text-xl font-bold text-white">12-Month Seasonal & Crowd Scoring</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="p-3">Month</th>
                <th className="p-3">Crowd Level</th>
                <th className="p-3">Cost Multiplier</th>
                <th className="p-3">Weather</th>
                <th className="p-3">Overall AI Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {dest.monthlyCalendar.map(m => (
                <tr key={m.month} className="hover:bg-slate-900/50">
                  <td className="p-3 font-bold text-white">{m.month}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                      m.crowdLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-400' : m.crowdLevel === 'Peak' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {m.crowdLevel}
                    </span>
                  </td>
                  <td className="p-3">{m.costMultiplier}x</td>
                  <td className="p-3">{m.weatherNote}</td>
                  <td className="p-3 font-extrabold text-sky-400">{m.overallScore} / 10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};