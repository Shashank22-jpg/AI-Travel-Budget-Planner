import React from 'react';
import { Calendar, MapPin, Users, ArrowRight, Trash2, Plus, Download, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';

export const MyTripsPage: React.FC<{ onNavigate: (page: string, params?: any) => void }> = ({ onNavigate }) => {
  const { savedTrips, deleteTrip } = useTrip();
  const { format } = useCurrency();
  const { addToast } = useToast();

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteTrip(id);
    addToast('Trip deleted from your saved list.', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">My Saved Trips</h1>
          <p className="text-xs text-slate-400 mt-1">Manage and review your AI-optimized travel itineraries</p>
        </div>
        <Button variant="gradient" size="md" onClick={() => onNavigate('plan')}>
          <Plus className="w-4 h-4 mr-2" /> Plan New Trip
        </Button>
      </div>

      {savedTrips.length === 0 ? (
        <Card className="p-12 border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 mx-auto flex items-center justify-center text-slate-500">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Saved Trips Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">Use our 9-step planning wizard to design your dream vacation with real-time seasonal timing insights.</p>
          <Button variant="primary" onClick={() => onNavigate('plan')}>Create First Trip</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedTrips.map(trip => (
            <Card
              key={trip.id}
              className="group border-slate-800 hover:border-sky-500/50 cursor-pointer overflow-hidden transition-all duration-300"
              onClick={() => onNavigate('trip-details', { id: trip.id })}
            >
              <div className="h-44 relative">
                <img src={trip.destinationImage} alt={trip.destinationName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 right-3">
                  <Badge variant="purple">{trip.travelStyle}</Badge>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-lg font-bold text-white">{trip.title}</h3>
                  <span className="text-xs text-slate-300 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-sky-400" /> From {trip.startingLocation}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div><span className="text-slate-500 block">Duration:</span> {trip.days} Days</div>
                  <div><span className="text-slate-500 block">Travelers:</span> {trip.travelers} Guests</div>
                  <div><span className="text-slate-500 block">Month:</span> {trip.startDate}</div>
                  <div><span className="text-slate-500 block">Cost / Person:</span> {format(trip.breakdown.costPerPerson)}</div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Total Estimated Cost</span>
                    <span className="text-lg font-extrabold text-sky-400">{format(trip.breakdown.total)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(trip.id, e)}
                      className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-slate-950 transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
