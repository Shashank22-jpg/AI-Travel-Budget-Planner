import React from 'react';
import { Calendar, MapPin, Users, ArrowLeft, Download, Share2, DollarSign, CheckCircle2, Sparkles, Navigation } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';

export const TripDetailsPage: React.FC<{ id?: string; onNavigate: (page: string) => void }> = ({ id, onNavigate }) => {
  const { savedTrips } = useTrip();
  const { format } = useCurrency();
  const { addToast } = useToast();

  const trip = savedTrips.find(t => t.id === id) || savedTrips[0];

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-2xl font-bold text-white">Trip Not Found</h2>
        <Button variant="primary" onClick={() => onNavigate('my-trips')}>Back to My Trips</Button>
      </div>
    );
  }

  const b = trip.breakdown;

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(trip, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `trip-${trip.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('Trip JSON exported successfully!', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <Button variant="outline" size="sm" onClick={() => onNavigate('my-trips')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to My Trips
        </Button>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleExportJSON}>
            <Download className="w-4 h-4 mr-2" /> Export JSON
          </Button>
          <Button variant="primary" size="sm" onClick={() => addToast('Shareable link copied to clipboard!', 'info')}>
            <Share2 className="w-4 h-4 mr-2" /> Share Itinerary
          </Button>
        </div>
      </div>

      <div className="relative rounded-3xl overflow-hidden border border-slate-800 h-64 md:h-80">
        <img src={trip.destinationImage} alt={trip.destinationName} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="purple">{trip.travelStyle} Style</Badge>
              {trip.distanceKm ? (
                <Badge variant="info" className="flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-sky-400" /> {trip.distanceKm.toLocaleString()} km
                </Badge>
              ) : null}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white">{trip.title}</h1>
            <p className="text-sm text-slate-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" /> {trip.startingLocation} ➔ {trip.destinationName} • {trip.startDate}
            </p>
          </div>
          <div className="text-right bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 block">Total Budget</span>
            <span className="text-3xl font-extrabold text-sky-400">{format(b.total)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-6 border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white">Itemized Budget Breakdown</h3>
          <div className="space-y-4 text-xs">
            {[
              { title: 'Transportation', amount: b.transportation, color: 'bg-sky-500' },
              { title: 'Accommodation', amount: b.accommodation, color: 'bg-indigo-500' },
              { title: 'Food & Dining', amount: b.food, color: 'bg-emerald-500' },
              { title: 'Activities & Tours', amount: b.activities, color: 'bg-amber-500' },
              { title: 'Local Transit', amount: b.localTransport, color: 'bg-purple-500' },
              { title: 'Shopping', amount: b.shopping, color: 'bg-pink-500' },
              { title: 'Insurance & Reserve', amount: b.insurance + b.emergency + b.miscellaneous, color: 'bg-rose-500' }
            ].map(item => (
              <div key={item.title} className="space-y-1">
                <div className="flex justify-between font-semibold text-slate-300">
                  <span>{item.title}</span>
                  <span>{format(item.amount)} ({Math.round((item.amount / b.total) * 100)}%)</span>
                </div>
                <Progress value={item.amount} max={b.total} colorClass={item.color} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" /> Day-by-Day Travel Schedule
          </h3>
          <div className="space-y-4 text-xs">
            {Array.from({ length: trip.days }).map((_, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold text-white">
                  <span>Day {i + 1} — {i === 0 ? 'Arrival & Sightseeing' : i === trip.days - 1 ? 'Departure & Shopping' : 'Attractions & Local Culture'}</span>
                  <Badge variant="slate">Day {i + 1}</Badge>
                </div>
                <p className="text-slate-400">Explore primary attractions in {trip.destinationName}, experience local cuisine, and commute via selected local transit.</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};