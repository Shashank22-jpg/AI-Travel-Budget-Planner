import React, { useState } from 'react';
import { 
  Compass, Calendar, Plane, Train, Bus, Car, Bike, Hotel, Utensils, 
  Activity as ActivityIcon, DollarSign, Sparkles, CheckCircle, ArrowRight, 
  ArrowLeft, Plus, Trash2, Sun, Users, ShieldCheck, Clock, Info, ChevronRight, Navigation, Globe, RefreshCw
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { LocationSearchInput } from '../components/common/LocationSearchInput';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { calculateTripBudget, getSeasonalFactor, calculateHaversineDistance, getTransportCostForMode } from '../services/calculationEngine';
import { getBestTravelDates, getTimingScore, getTransportRecommendation } from '../services/aiService';
import { getOrSynthesizeDestination } from '../services/destinationService';
import { TransportMode, AccommodationType, FoodPreference, TravelStyle, Activity, LocationData } from '../types';

export const PlanTripPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { wizardState, updateWizardState } = useTrip();
  const { format } = useCurrency();
  const [currentStep, setCurrentStep] = useState(1);
  const [customActivityName, setCustomActivityName] = useState('');
  const [customActivityCost, setCustomActivityCost] = useState('');

  const dest = wizardState.destination || POPULAR_DESTINATIONS[0];

  const steps = [
    { num: 1, title: 'Destination' },
    { num: 2, title: 'Dates & Season' },
    { num: 3, title: 'Transport' },
    { num: 4, title: 'Accommodation' },
    { num: 5, title: 'Food' },
    { num: 6, title: 'Activities' },
    { num: 7, title: 'Local Transit' },
    { num: 8, title: 'Additional' },
    { num: 9, title: 'Review Style' }
  ];

  const currentBreakdown = calculateTripBudget(wizardState);
  const timingScore = getTimingScore(dest, wizardState.selectedMonth);
  const bestDates = getBestTravelDates(dest, wizardState.selectedMonth, wizardState.days, wizardState.maxBudget);
  const aiTransportRec = getTransportRecommendation(dest, wizardState.transportMode, wizardState.travelers);
  const seasonalFactor = getSeasonalFactor(dest, wizardState.selectedMonth);

  const toggleActivity = (act: Activity) => {
    const exists = wizardState.selectedActivities.some(a => a.id === act.id);
    if (exists) {
      updateWizardState({
        selectedActivities: wizardState.selectedActivities.filter(a => a.id !== act.id)
      });
    } else {
      updateWizardState({
        selectedActivities: [...wizardState.selectedActivities, act]
      });
    }
  };

  const handleAddCustomActivity = () => {
    if (!customActivityName || !customActivityCost) return;
    const newAct: Activity = {
      id: 'custom-' + Date.now(),
      name: customActivityName,
      cost: Number(customActivityCost),
      duration: 'Custom',
      category: 'Sightseeing'
    };
    updateWizardState({
      customActivities: [...wizardState.customActivities, newAct]
    });
    setCustomActivityName('');
    setCustomActivityCost('');
  };

  const removeCustomActivity = (id: string) => {
    updateWizardState({
      customActivities: wizardState.customActivities.filter(a => a.id !== id)
    });
  };

  const handleSelectStartingLocation = (loc: LocationData) => {
    let distance = wizardState.distanceKm || 0;
    if (wizardState.destinationData) {
      distance = calculateHaversineDistance(loc.latitude, loc.longitude, wizardState.destinationData.latitude, wizardState.destinationData.longitude);
    }
    updateWizardState({
      startingLocation: loc.displayName || loc.name,
      startingLocationData: loc,
      distanceKm: distance
    });
  };

  const handleSelectDestinationLocation = (loc: LocationData) => {
    const synthesized = getOrSynthesizeDestination(loc);
    let distance = 0;
    if (wizardState.startingLocationData) {
      distance = calculateHaversineDistance(wizardState.startingLocationData.latitude, wizardState.startingLocationData.longitude, loc.latitude, loc.longitude);
    }
    updateWizardState({
      destination: synthesized,
      destinationData: loc,
      distanceKm: distance,
      nightlyHotelRate: synthesized.averageHotelCost,
      selectedActivities: synthesized.activities ? [synthesized.activities[0]] : []
    });
  };

  const handleNext = () => {
    if (currentStep < 9) {
      setCurrentStep(currentStep + 1);
    } else {
      onNavigate('results');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Trip Planning Wizard</h1>
            <p className="text-xs text-slate-400 mt-1">Configure your global requirements to generate an AI-optimized budget</p>
          </div>
          <Badge variant="purple" className="px-3 py-1 text-xs">
            Step {currentStep} of 9
          </Badge>
        </div>

        <div className="hidden md:flex justify-between items-center bg-slate-900/90 p-2 rounded-2xl border border-slate-800">
          {steps.map(s => {
            const isCompleted = s.num < currentStep;
            const isCurrent = s.num === currentStep;
            return (
              <button
                key={s.num}
                onClick={() => setCurrentStep(s.num)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isCurrent
                    ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-500/20'
                    : isCompleted
                    ? 'text-sky-400 hover:bg-slate-800/80'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isCurrent ? 'bg-slate-950 text-sky-400' : isCompleted ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800'
                }`}>
                  {s.num}
                </span>
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        <Progress value={currentStep} max={9} colorClass="bg-gradient-to-r from-sky-500 to-teal-400" />
      </div>

      <Card className="p-8 border-slate-800 shadow-2xl">
        {currentStep === 1 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 1 — Global Origin & Destination Search</h2>
              <p className="text-xs text-slate-400">Search for any city, country, island, or tourist destination worldwide.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <LocationSearchInput
                  label="Starting Location (Origin)"
                  placeholder="Search starting city/country (e.g. Hyderabad, New York)..."
                  value={wizardState.startingLocation}
                  onSelectLocation={handleSelectStartingLocation}
                />
              </div>

              <div>
                <LocationSearchInput
                  label="Destination (Global Search)"
                  placeholder="Search any destination in the world (e.g. Paris, Tokyo, Santorini)..."
                  value={dest ? (dest.displayName || dest.name) : ''}
                  onSelectLocation={handleSelectDestinationLocation}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Number of Travelers</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={wizardState.travelers}
                  onChange={e => updateWizardState({ travelers: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Trip Duration (Days)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={wizardState.days}
                  onChange={e => updateWizardState({ days: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {wizardState.distanceKm ? (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-950/80 to-slate-900 border border-sky-500/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <Navigation className="w-5 h-5 text-sky-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 block">Calculated Geographic Route:</span>
                    <strong className="text-white text-sm">
                      {wizardState.startingLocation} ➔ {dest.name}, {dest.country}
                    </strong>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="purple">Geographic Distance</Badge>
                  <span className="text-base font-extrabold text-sky-400 block mt-0.5">
                    {wizardState.distanceKm.toLocaleString()} km
                  </span>
                </div>
              </div>
            ) : null}

            <div className="mt-8 bg-slate-950 p-6 rounded-2xl border border-slate-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Destination Intelligence Profile
                </span>
                {dest.isCustomLocation ? (
                  <Badge variant="purple">AI Synthesized Profile</Badge>
                ) : (
                  <Badge variant="success">Recommended: {dest.recommendedPeriods}</Badge>
                )}
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center">
                <img src={dest.image} alt={dest.name} className="w-full md:w-48 h-32 rounded-xl object-cover" />
                <div className="flex-1 space-y-2 text-xs">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>{dest.flag || '📍'}</span> {dest.name}, {dest.country}
                  </h3>
                  <p className="text-slate-400">{dest.description}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-slate-300">
                    <div><span className="text-slate-500 block">Peak Season:</span> {dest.peakSeason}</div>
                    <div><span className="text-slate-500 block">Off Season:</span> {dest.offSeason}</div>
                    <div><span className="text-slate-500 block">Avg Daily Cost:</span> {format(dest.averageDailyCost)}</div>
                    <div><span className="text-slate-500 block">Avg Hotel:</span> {format(dest.averageHotelCost)}/night</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {currentStep === 2 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 2 — Travel Dates & Best Time Intelligence</h2>
              <p className="text-xs text-slate-400">Interactive 12-month calendar scoring weather, crowd levels, and costs for {dest.name}.</p>
            </div>

            <div className="bg-gradient-to-r from-sky-950/80 to-slate-900 p-6 rounded-2xl border border-sky-500/30 flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">AI Trip Timing Score</span>
                <div className="text-4xl font-extrabold text-white mt-1">{timingScore.overall} <span className="text-lg text-slate-400 font-normal">/ 10</span></div>
                <p className="text-xs text-slate-300 mt-1 max-w-md">{timingScore.explanation}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Weather</span>
                  <strong className="text-sky-400 text-base">{timingScore.weather}/10</strong>
                </div>
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Costs</span>
                  <strong className="text-emerald-400 text-base">{timingScore.cost}/10</strong>
                </div>
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block">Crowds</span>
                  <strong className="text-amber-400 text-base">{timingScore.crowds}/10</strong>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-3">Select Travel Month</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {dest.monthlyCalendar.map(m => {
                  const isSelected = wizardState.selectedMonth.toLowerCase() === m.month.toLowerCase();
                  return (
                    <button
                      key={m.month}
                      onClick={() => updateWizardState({ selectedMonth: m.month })}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        isSelected 
                          ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold shadow-lg shadow-sky-500/20 scale-105'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span className="block text-xs font-extrabold uppercase">{m.short}</span>
                      <span className="block text-[10px] mt-1 opacity-80">Score {m.overallScore}</span>
                      <span className={`inline-block w-2 h-2 rounded-full mt-1 ${
                        m.crowdLevel === 'Low' ? 'bg-emerald-400' : m.crowdLevel === 'Peak' ? 'bg-rose-400' : 'bg-amber-400'
                      }`} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" /> AI Recommended Date Windows
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {Object.values(bestDates).map((rec, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <Badge variant="info">{rec.badge}</Badge>
                      <span className="text-emerald-400 font-semibold">{rec.savings}</span>
                    </div>
                    <h4 className="font-bold text-white text-sm">{rec.period}</h4>
                    <p className="text-slate-400">{rec.reasoning}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 3 — Transportation & Journey Type</h2>
              <p className="text-xs text-slate-400">Select journey type (Round Trip vs One-Way) and compare travel mode trade-offs.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-slate-300 font-bold text-xs uppercase tracking-wider block mb-2">Select Journey Type:</span>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => updateWizardState({ transportOneWay: false })}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        !wizardState.transportOneWay 
                          ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25 scale-105 ring-2 ring-sky-400' 
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <RefreshCw className="w-4 h-4" /> Round Trip (2-Way Journey)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateWizardState({ transportOneWay: true })}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        wizardState.transportOneWay 
                          ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/25 scale-105 ring-2 ring-sky-400' 
                          : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" /> One-Way Journey Only
                    </button>
                  </div>
                </div>

                <div className="text-left sm:text-right bg-slate-900/90 p-4 rounded-xl border border-slate-800 min-w-[200px]">
                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">Active Transport Subtotal:</span>
                  <span className="text-2xl font-extrabold text-sky-400 block">
                    {format(currentBreakdown.transportation)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    ({wizardState.transportOneWay ? '1-Way' : '2-Way Round Trip'} • {wizardState.travelers} travelers)
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <h4 className="font-bold text-sky-300">AI Transport Recommendation: {aiTransportRec.bestOption}</h4>
                <p className="text-slate-300">{aiTransportRec.reasoning} — <strong className="text-emerald-400">{aiTransportRec.savingsMessage}</strong></p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {dest.transportOptions.map(opt => {
                const isSelected = wizardState.transportMode === opt.mode;
                const costDetails = getTransportCostForMode(opt.mode, wizardState);

                return (
                  <div
                    key={opt.mode}
                    onClick={() => updateWizardState({ transportMode: opt.mode })}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-sky-500/15 border-sky-400 text-white shadow-xl shadow-sky-500/10 ring-2 ring-sky-500/50 scale-[1.02]'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-2xl">
                          {opt.mode === 'Flight' ? '✈️' : opt.mode === 'Train' ? '🚆' : opt.mode === 'Bus' ? '🚌' : opt.mode === 'Car' ? '🚗' : '🏍️'}
                        </span>
                        {opt.isBestValue && <Badge variant="success">Best Value</Badge>}
                        {opt.isCheapest && <Badge variant="info">Cheapest</Badge>}
                      </div>
                      <h3 className="font-bold text-sm text-white mb-1">{opt.mode}</h3>
                      <p className="text-xs text-slate-400 mb-3">{opt.durationFormatted} journey</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 space-y-1">
                      <div className="text-base font-extrabold text-sky-400">
                        {format(costDetails.perPersonTotal)} <span className="text-[10px] font-normal text-slate-400">/person</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {wizardState.transportOneWay ? 'One-Way Fare' : 'Round-Trip Fare (2-Way)'}
                      </div>
                      <div className="text-xs font-semibold text-slate-300 pt-1">
                        Total: <span className="text-white font-bold">{format(costDetails.totalAllTravelers)}</span> ({wizardState.travelers} guests)
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {currentStep === 4 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 4 — Accommodation Selection</h2>
              <p className="text-xs text-slate-400">Choose stay tier, nightly hotel rates, and number of rooms.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Accommodation Type</label>
                <select
                  value={wizardState.accommodationType}
                  onChange={e => {
                    const type = e.target.value as AccommodationType;
                    let rate = 2500;
                    if (type === 'Hostel') rate = 800;
                    if (type === 'Budget Hotel') rate = 1800;
                    if (type === '3-Star Hotel') rate = 3500;
                    if (type === '4-Star Hotel') rate = 6500;
                    if (type === '5-Star Hotel' || type === 'Resort') rate = 11000;
                    updateWizardState({ accommodationType: type, nightlyHotelRate: rate });
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="Hostel">Hostel / Dorm (Budget)</option>
                  <option value="Budget Hotel">Budget Hotel / Guesthouse</option>
                  <option value="3-Star Hotel">3-Star Hotel / Boutique Stay</option>
                  <option value="4-Star Hotel">4-Star Hotel / Premium</option>
                  <option value="5-Star Hotel">5-Star Luxury Hotel</option>
                  <option value="Resort">Beach / Mountain Resort</option>
                  <option value="Airbnb">Airbnb Apartment / Rental</option>
                  <option value="Homestay">Traditional Homestay</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Estimated Nightly Rate per Room</label>
                <input
                  type="number"
                  min={200}
                  step={100}
                  value={wizardState.nightlyHotelRate}
                  onChange={e => updateWizardState({ nightlyHotelRate: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Number of Rooms</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={wizardState.rooms}
                  onChange={e => updateWizardState({ rooms: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Total Nights</label>
                <input
                  type="number"
                  disabled
                  value={Math.max(1, wizardState.days - 1)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-400"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-400 block">Calculated Stay Subtotal ({wizardState.days - 1} nights × {wizardState.rooms} room)</span>
                <span className="text-xs text-amber-400">Seasonal Multiplier: {seasonalFactor.accommodationMultiplier}x ({seasonalFactor.seasonType} season)</span>
              </div>
              <div className="text-2xl font-extrabold text-sky-400">
                {format(currentBreakdown.accommodation)}
              </div>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 5 — Food & Dining Preferences</h2>
              <p className="text-xs text-slate-400">Configure daily food budget per traveler.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { type: 'Budget' as FoodPreference, title: 'Budget Dining', cost: 800, desc: 'Street food, local cafes, self-service' },
                { type: 'Standard' as FoodPreference, title: 'Standard Dining', cost: 1500, desc: 'Mid-range restaurants, specialty cafes' },
                { type: 'Luxury' as FoodPreference, title: 'Luxury Dining', cost: 3000, desc: 'Fine dining, gourmet restaurants, hotel buffets' }
              ].map(f => (
                <div
                  key={f.type}
                  onClick={() => updateWizardState({ foodPreference: f.type, dailyFoodCostPerPerson: f.cost })}
                  className={`p-6 rounded-2xl border cursor-pointer transition-all ${
                    wizardState.foodPreference === f.type
                      ? 'bg-sky-500/15 border-sky-400 text-white shadow-xl'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <h3 className="font-bold text-white text-base mb-1">{f.title}</h3>
                  <p className="text-xs text-slate-400 mb-3">{f.desc}</p>
                  <div className="text-lg font-extrabold text-sky-400">{format(f.cost)} <span className="text-[10px] font-normal text-slate-500">/day/person</span></div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Total Food Estimate ({wizardState.travelers} travelers × {wizardState.days} days)</span>
              <div className="text-2xl font-extrabold text-sky-400">{format(currentBreakdown.food)}</div>
            </div>
          </div>
        )}

        {currentStep === 6 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 6 — Activities & Experiences</h2>
              <p className="text-xs text-slate-400">Select top attraction packages or add custom tours.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dest.activities.map(act => {
                const isSelected = wizardState.selectedActivities.some(a => a.id === act.id);
                return (
                  <div
                    key={act.id}
                    onClick={() => toggleActivity(act)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-sky-500/15 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div>
                      <Badge variant="slate" className="mb-1">{act.category}</Badge>
                      <h4 className="font-bold text-sm text-white">{act.name}</h4>
                      <span className="text-xs text-slate-400">{act.duration}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-sky-400 block">{format(act.cost)}</span>
                      <span className={`text-[10px] ${isSelected ? 'text-sky-300 font-bold' : 'text-slate-500'}`}>
                        {isSelected ? '✓ Selected' : '+ Add'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-300">Add Custom Activity</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Activity Name (e.g. Scuba diving)"
                  value={customActivityName}
                  onChange={e => setCustomActivityName(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  placeholder="Cost (in INR)"
                  value={customActivityCost}
                  onChange={e => setCustomActivityCost(e.target.value)}
                  className="w-32 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <Button variant="primary" size="sm" onClick={handleAddCustomActivity}>
                  <Plus className="w-4 h-4 mr-1" /> Add Activity
                </Button>
              </div>

              {wizardState.customActivities.length > 0 && (
                <div className="space-y-2 pt-2">
                  {wizardState.customActivities.map(ca => (
                    <div key={ca.id} className="flex justify-between items-center text-xs bg-slate-900 p-2 rounded-lg text-slate-300">
                      <span>{ca.name} ({format(ca.cost)})</span>
                      <button onClick={() => removeCustomActivity(ca.id)} className="text-rose-400 hover:text-rose-300">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 7 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 7 — Local Transportation</h2>
              <p className="text-xs text-slate-400">Estimate daily local transit (Taxi, Metro, Rental Scooter, Bus).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Primary Mode</label>
                <select
                  value={wizardState.localTransportMode}
                  onChange={e => updateWizardState({ localTransportMode: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="Taxi">Taxi / Cabs (Uber / Ola)</option>
                  <option value="Metro">Metro / Public Bus</option>
                  <option value="Rental Bike">Rental Scooter / Bike</option>
                  <option value="Rental Car">Self-Drive Rental Car</option>
                  <option value="Auto">Auto Rickshaw / Tuk Tuk</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Estimated Daily Local Transit Cost</label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={wizardState.dailyLocalTransportCost}
                  onChange={e => updateWizardState({ dailyLocalTransportCost: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Total Local Transport ({wizardState.days} days)</span>
              <div className="text-2xl font-extrabold text-sky-400">{format(currentBreakdown.localTransport)}</div>
            </div>
          </div>
        )}

        {currentStep === 8 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 8 — Shopping, Insurance & Emergency Fund</h2>
              <p className="text-xs text-slate-400">Configure safety cushions and souvenir shopping budgets.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Shopping Budget</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={wizardState.shoppingBudget}
                  onChange={e => updateWizardState({ shoppingBudget: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Travel Insurance</label>
                <input
                  type="number"
                  min={0}
                  step={200}
                  value={wizardState.insuranceCost}
                  onChange={e => updateWizardState({ insuranceCost: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Emergency Reserve Fund</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={wizardState.emergencyFund}
                  onChange={e => updateWizardState({ emergencyFund: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Miscellaneous Expenses</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={wizardState.miscellaneousCost}
                  onChange={e => updateWizardState({ miscellaneousCost: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 9 && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Step 9 — Travel Style & Target Budget Limit</h2>
              <p className="text-xs text-slate-400">Set your budget cap and review the calculated total.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {[
                { style: 'Budget' as TravelStyle, title: 'Budget Style', desc: 'Hostels, public transit, local street food' },
                { style: 'Standard' as TravelStyle, title: 'Standard Style', desc: '3-Star hotels, express trains, comfortable dining' },
                { style: 'Luxury' as TravelStyle, title: 'Luxury Style', desc: '5-Star resorts, flights, gourmet fine dining' }
              ].map(s => (
                <div
                  key={s.style}
                  onClick={() => updateWizardState({ travelStyle: s.style })}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    wizardState.travelStyle === s.style
                      ? 'bg-sky-500/15 border-sky-400 text-white shadow-xl'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <h4 className="font-bold text-white text-sm mb-1">{s.title}</h4>
                  <p className="text-xs text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Set Maximum Budget Cap</label>
              <input
                type="number"
                min={5000}
                step={1000}
                value={wizardState.maxBudget}
                onChange={e => updateWizardState({ maxBudget: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-base font-bold text-sky-400 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-200">Total Calculated Cost</span>
                <span className="text-2xl font-extrabold text-white">{format(currentBreakdown.total)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Target Budget Limit</span>
                <span className="text-slate-200 font-semibold">{format(wizardState.maxBudget)}</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs font-bold">
                <span>Budget Status:</span>
                <span className={currentBreakdown.total <= wizardState.maxBudget ? 'text-emerald-400' : 'text-rose-400'}>
                  {currentBreakdown.total <= wizardState.maxBudget 
                    ? '✅ Within Budget' 
                    : `⚠️ Over Budget by ${format(currentBreakdown.total - wizardState.maxBudget)}`}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-8 border-t border-slate-800 mt-8">
          <Button
            variant="outline"
            size="md"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>

          <Button
            variant="gradient"
            size="lg"
            onClick={handleNext}
          >
            {currentStep === 9 ? 'Calculate & View Results' : 'Next Step'} <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </Card>
    </div>
  );
};