import React, { useState } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  Sparkles, DollarSign, CheckCircle2, ArrowRight, Download, Share2, 
  Sliders, Calendar, MapPin, Users, RefreshCw, ShieldAlert, Zap, Compass, Navigation 
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Slider } from '../components/ui/Slider';
import { Tabs } from '../components/ui/Tabs';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { calculateTripBudget } from '../services/calculationEngine';
import { getAiOptimizedBudget, compareTravelPlans, getBestTravelDates } from '../services/aiService';

const CHART_COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f59e0b', '#ec4899', '#a78bfa', '#f43f5e'];

export const TripResultsPage: React.FC<{ onNavigate: (page: string, params?: any) => void }> = ({ onNavigate }) => {
  const { wizardState, updateWizardState, saveTrip } = useTrip();
  const { format } = useCurrency();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const dest = wizardState.destination;
  if (!dest) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-2xl font-bold text-white">No Trip Configured Yet</h2>
        <p className="text-sm text-slate-400">Please start with the Trip Planning Wizard to generate your budget breakdown.</p>
        <Button variant="primary" onClick={() => onNavigate('plan')}>Start Planning Trip</Button>
      </div>
    );
  }

  const breakdown = calculateTripBudget(wizardState);
  const optimization = getAiOptimizedBudget(wizardState);
  const planComparison = compareTravelPlans(wizardState);

  const chartData = [
    { name: 'Transport', value: breakdown.transportation },
    { name: 'Stay', value: breakdown.accommodation },
    { name: 'Food', value: breakdown.food },
    { name: 'Activities', value: breakdown.activities },
    { name: 'Local Transit', value: breakdown.localTransport },
    { name: 'Shopping', value: breakdown.shopping },
    { name: 'Safety & Misc', value: breakdown.insurance + breakdown.emergency + breakdown.miscellaneous }
  ];

  const barData = [
    { name: 'Budget Tier', cost: planComparison.budget.totalCost },
    { name: 'Standard (Your Plan)', cost: breakdown.total },
    { name: 'Luxury Tier', cost: planComparison.luxury.totalCost }
  ];

  const handleSaveTrip = () => {
    if (!isAuthenticated) {
      addToast('Please sign in or register an account to save your trip!', 'info');
      onNavigate('login');
      return;
    }

    const saved = saveTrip({
      title: `${wizardState.days}-Day ${dest.name} Trip`,
      destinationId: dest.id,
      destinationName: dest.name,
      destinationImage: dest.image,
      startingLocation: wizardState.startingLocation,
      startingLocationData: wizardState.startingLocationData,
      destinationData: wizardState.destinationData,
      distanceKm: wizardState.distanceKm,
      startDate: wizardState.selectedMonth + ' 2026',
      travelers: wizardState.travelers,
      days: wizardState.days,
      breakdown: breakdown,
      travelStyle: wizardState.travelStyle
    });
    addToast('Trip successfully saved to My Trips dashboard!', 'success');
    onNavigate('trip-details', { id: saved.id });
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="purple">AI Optimization Complete</Badge>
            {wizardState.distanceKm ? (
              <Badge variant="info" className="flex items-center gap-1">
                <Navigation className="w-3 h-3 text-sky-400" /> Distance: {wizardState.distanceKm.toLocaleString()} km
              </Badge>
            ) : null}
          </div>
          <h1 className="text-3xl font-extrabold text-white">{wizardState.days} Days in {dest.name}, {dest.country}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Departing from {wizardState.startingLocation} • {wizardState.travelers} Travelers • {wizardState.selectedMonth}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => onNavigate('plan')}>
            <Sliders className="w-4 h-4 mr-2" /> Modify Wizard
          </Button>
          <Button variant="gradient" size="sm" onClick={handleSaveTrip}>
            <CheckCircle2 className="w-4 h-4 mr-2" /> Save Trip to Account
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400 font-extrabold">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Total Calculated Cost</span>
            <strong className="text-2xl font-extrabold text-white">{format(breakdown.total)}</strong>
          </div>
        </Card>

        <Card className="p-5 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-extrabold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Cost Per Person</span>
            <strong className="text-2xl font-extrabold text-emerald-400">{format(breakdown.costPerPerson)}</strong>
          </div>
        </Card>

        <Card className="p-5 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 font-extrabold">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">AI Potential Savings</span>
            <strong className="text-2xl font-extrabold text-amber-400">{format(optimization.totalSavings)}</strong>
          </div>
        </Card>

        <Card className="p-5 border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 font-extrabold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Daily Average Spend</span>
            <strong className="text-2xl font-extrabold text-purple-400">{format(breakdown.dailyAverage)}</strong>
          </div>
        </Card>
      </div>

      <Tabs
        tabs={[
          { id: 'overview', label: 'Budget Analytics & Charts' },
          { id: 'optimization', label: `AI Smart Savings (${format(optimization.totalSavings)})` },
          { id: 'plans', label: 'Tier Plan Comparison' },
          { id: 'sliders', label: 'Live Adjustment Sliders' }
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="p-6 border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Expense Distribution Breakdown</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => format(Number(v))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Cost Comparison Across Travel Tiers</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip formatter={(v: any) => format(Number(v))} />
                  <Bar dataKey="cost" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'optimization' && (
        <Card className="p-8 border-slate-800 space-y-6">
          <div className="flex justify-between items-center bg-gradient-to-r from-sky-950/80 to-slate-900 p-6 rounded-2xl border border-sky-500/30">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400" /> AI Optimized Total: {format(optimization.optimizedTotal)}
              </h3>
              <p className="text-xs text-slate-300 mt-1">Applying all recommended smart optimizations reduces cost by {optimization.savingsPercentage}%</p>
            </div>
            <Button variant="primary" size="md" onClick={() => {
              updateWizardState({
                transportMode: 'Train',
                accommodationType: '3-Star Hotel',
                nightlyHotelRate: dest.averageHotelCost * 0.8
              });
              addToast('Applied AI budget optimizations to your active plan!', 'info');
            }}>
              Apply Optimizations
            </Button>
          </div>

          <div className="space-y-4">
            {optimization.suggestions.map((sug: any, i: number) => (
              <div key={i} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center gap-4">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{sug.category}</Badge>
                    <span className="font-bold text-white text-sm">{sug.title}</span>
                  </div>
                  <p className="text-slate-400">{sug.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-bold text-emerald-400 block">Save {format(sug.potentialSavings)}</span>
                  <span className="text-[10px] text-slate-500">Impact: {sug.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[planComparison.budget, planComparison.standard, planComparison.luxury].map(plan => (
            <Card key={plan.title} className={`p-6 border-slate-800 space-y-4 ${plan.title === 'Standard Plan' ? 'ring-2 ring-sky-500' : ''}`}>
              <Badge variant={plan.title === 'Budget Plan' ? 'success' : plan.title === 'Standard Plan' ? 'info' : 'purple'}>
                {plan.title}
              </Badge>
              <div className="text-3xl font-extrabold text-white">{format(plan.totalCost)}</div>
              <p className="text-xs text-slate-400">{plan.description}</p>
              <div className="space-y-2 text-xs text-slate-300 pt-4 border-t border-slate-800">
                <div><strong>Transport:</strong> {plan.transport}</div>
                <div><strong>Accommodation:</strong> {plan.stay}</div>
                <div><strong>Food:</strong> {plan.dining}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'sliders' && (
        <Card className="p-8 border-slate-800 space-y-6">
          <h3 className="text-xl font-bold text-white mb-4">Interactive Budget Recalculator</h3>
          <div className="space-y-6">
            <Slider
              label="Trip Duration (Days)"
              value={wizardState.days}
              min={1}
              max={30}
              step={1}
              unit=" Days"
              onChange={val => updateWizardState({ days: val })}
            />
            <Slider
              label="Number of Travelers"
              value={wizardState.travelers}
              min={1}
              max={15}
              step={1}
              unit=" People"
              onChange={val => updateWizardState({ travelers: val })}
            />
            <Slider
              label="Nightly Room Rate"
              value={wizardState.nightlyHotelRate}
              min={500}
              max={25000}
              step={250}
              unit=""
              onChange={val => updateWizardState({ nightlyHotelRate: val })}
            />
            <Slider
              label="Daily Food Cost per Person"
              value={wizardState.dailyFoodCostPerPerson}
              min={300}
              max={10000}
              step={100}
              unit=""
              onChange={val => updateWizardState({ dailyFoodCostPerPerson: val })}
            />
          </div>
        </Card>
      )}
    </div>
  );
};