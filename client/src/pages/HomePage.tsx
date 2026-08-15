import React from 'react';
import { 
  Sparkles, Compass, MapPin, Calendar, ArrowRight, DollarSign, TrendingUp, 
  ShieldCheck, CheckCircle2, Zap, Layers, BarChart3, Clock, ChevronRight, Search, Navigation
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LocationSearchInput } from '../components/common/LocationSearchInput';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { getOrSynthesizeDestination } from '../services/destinationService';
import { LocationData } from '../types';

export const HomePage: React.FC<{ onNavigate: (page: string, params?: any) => void }> = ({ onNavigate }) => {
  const { format } = useCurrency();
  const { updateWizardState } = useTrip();

  const handleSelectDestination = (dest: any) => {
    updateWizardState({
      destination: dest,
      nightlyHotelRate: dest.averageHotelCost,
      selectedActivities: dest.activities ? [dest.activities[0]] : []
    });
    onNavigate('plan');
  };

  const handleGlobalLocationSelect = (loc: LocationData) => {
    const dest = getOrSynthesizeDestination(loc);
    updateWizardState({
      destination: dest,
      destinationData: loc,
      nightlyHotelRate: dest.averageHotelCost,
      selectedActivities: dest.activities ? [dest.activities[0]] : []
    });
    onNavigate('plan');
  };

  return (
    <div className="space-y-20 pb-20 animate-fade-in">
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-500/20 via-teal-400/10 to-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            <Badge variant="purple" className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 inline text-sky-400" />
              Global AI Travel Planning & Budget Optimization Platform
            </Badge>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight">
              Search Any Destination Worldwide & <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-400">Optimize Total Costs</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Search any city, country, island, or tourist landmark across the globe. Travel Budget AI calculates distance, seasonal pricing, transport comparisons, and itemized travel budgets in seconds.
            </p>

            <div className="max-w-2xl mx-auto pt-4">
              <div className="bg-slate-900/90 p-4 rounded-3xl border border-sky-500/30 shadow-2xl space-y-3">
                <LocationSearchInput
                  placeholder="Where do you want to go? (e.g. Paris, Tokyo, Bali, New York, Manali)..."
                  onSelectLocation={handleGlobalLocationSelect}
                />
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 px-2 pt-1">
                  <span>Popular:</span>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_DESTINATIONS.slice(0, 5).map(d => (
                      <button
                        key={d.id}
                        onClick={() => handleSelectDestination(d)}
                        className="hover:text-sky-400 text-slate-300 font-semibold"
                      >
                        {d.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Button
                variant="gradient"
                size="lg"
                onClick={() => onNavigate('plan')}
                className="w-full sm:w-auto text-base px-8 py-4 shadow-xl shadow-sky-500/25"
              >
                Start 9-Step Wizard <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('destinations')}
                className="w-full sm:w-auto text-base px-8 py-4 border-slate-800"
              >
                Explore Destinations
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="space-y-3 max-w-xl">
              <Badge variant="info">Global Intelligence</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Popular Destination Quick Chips</h2>
              <p className="text-xs sm:text-sm text-slate-400">Select any featured location to instantly load budget benchmarks and seasonal timing scores.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
              {POPULAR_DESTINATIONS.slice(0, 3).map(d => (
                <div 
                  key={d.id} 
                  onClick={() => handleSelectDestination(d)}
                  className="bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-sky-500/50 cursor-pointer transition-all duration-300 group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-sm text-white group-hover:text-sky-400 transition-colors">{d.name}</h3>
                    <Badge variant="slate" className="text-[10px]">{d.recommendedPeriods}</Badge>
                  </div>
                  <span className="text-xs text-slate-400 block">{d.country}</span>
                  <div className="mt-3 pt-3 border-t border-slate-900 flex justify-between items-center text-xs">
                    <span className="text-slate-400">Avg Daily:</span>
                    <span className="font-extrabold text-emerald-400">{format(d.averageDailyCost)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};