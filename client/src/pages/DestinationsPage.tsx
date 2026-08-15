import React, { useState } from 'react';
import { Search, MapPin, Sparkles, Filter, ChevronRight, Star, Globe } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { LocationSearchInput } from '../components/common/LocationSearchInput';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { getOrSynthesizeDestination } from '../services/destinationService';
import { LocationData } from '../types';

export const DestinationsPage: React.FC<{ onNavigate: (page: string, params?: any) => void }> = ({ onNavigate }) => {
  const { format } = useCurrency();
  const { updateWizardState } = useTrip();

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="space-y-4 text-center max-w-3xl mx-auto">
        <Badge variant="purple">Global Destination Discovery</Badge>
        <h1 className="text-4xl font-extrabold text-white">Search Any Travel Spot Worldwide</h1>
        <p className="text-sm text-slate-400">Discover peak season windows, weather patterns, crowd levels, and daily average budgets for any city, country, or tourist landmark.</p>
      </div>

      <div className="max-w-3xl mx-auto bg-slate-900/90 p-4 rounded-3xl border border-sky-500/30 shadow-2xl">
        <LocationSearchInput
          placeholder="Search any destination in the world (e.g. Kyoto, Reykjavik, Santorini, Kathmandu, Manali)..."
          onSelectLocation={handleGlobalLocationSelect}
        />
      </div>

      <div className="pt-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-400" /> Featured Popular Destinations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {POPULAR_DESTINATIONS.map(dest => (
            <Card
              key={dest.id}
              className="group border-slate-800 hover:border-sky-500/50 cursor-pointer overflow-hidden transition-all duration-300"
              onClick={() => onNavigate('destination-details', { id: dest.id })}
            >
              <div className="h-48 relative">
                <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 right-3">
                  <Badge variant={dest.type === 'Domestic' ? 'info' : 'purple'}>{dest.type || 'Featured'}</Badge>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-xl font-bold text-white">{dest.name}, {dest.country}</h3>
                  <span className="text-xs text-sky-400 font-semibold">{dest.recommendedPeriods}</span>
                </div>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <p className="text-slate-400 line-clamp-2">{dest.description}</p>
                <div className="grid grid-cols-2 gap-2 text-slate-300 pt-2 border-t border-slate-800/80">
                  <div><span className="text-slate-500 block">Avg Daily Cost:</span> <strong className="text-sky-400 text-sm">{format(dest.averageDailyCost)}</strong></div>
                  <div><span className="text-slate-500 block">Avg Hotel Cost:</span> <strong className="text-white text-sm">{format(dest.averageHotelCost)}</strong></div>
                </div>

                <Button variant="outline" size="sm" className="w-full justify-between mt-2">
                  <span>View 12-Month Calendar</span> <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};