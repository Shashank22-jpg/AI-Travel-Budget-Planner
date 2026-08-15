import React from 'react';
import { Compass, Sparkles, User, Globe, Bookmark, Plus, Menu, X, DollarSign, LogOut } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useTrip } from '../../context/TripContext';
import { useToast } from '../../context/ToastContext';
import { CurrencyConfig } from '../../types';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string, params?: any) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { user, logout } = useAuth();
  const { currency, setCurrency, availableCurrencies } = useCurrency();
  const { savedTrips } = useTrip();
  const { addToast } = useToast();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'plan', label: 'Trip Planner' },
    { id: 'destinations', label: 'Destinations' },
    { id: 'my-trips', label: `My Trips (${savedTrips.length})` },
    { id: 'ai-assistant', label: 'AI Advisor' },
    { id: 'about', label: 'About' }
  ];

  const handleLogout = () => {
    logout();
    addToast('Signed out successfully.', 'info');
    onNavigate('home');
  };

  return (
    <nav className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 via-teal-400 to-indigo-500 p-0.5 shadow-lg shadow-sky-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Compass className="w-6 h-6 text-sky-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">Travel Budget <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-teal-300">AI</span></span>
                <Badge variant="purple" className="text-[10px] py-0.5 px-2">v2.5 Pro</Badge>
              </div>
              <span className="text-[10px] font-medium text-slate-400 block -mt-1 tracking-wider uppercase">Smart Trip Optimizer</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800/60">
            {navLinks.map(link => {
              const isActive = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive 
                      ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value as any)}
                className="bg-transparent text-slate-200 text-xs font-bold focus:outline-none cursor-pointer"
              >
                {availableCurrencies.map((c: CurrencyConfig) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onNavigate('dashboard')}
                  className="border-slate-800 text-xs"
                >
                  <User className="w-4 h-4 mr-1 text-sky-400" /> {user.name}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-400 p-2"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
                <Button 
                  variant="gradient" 
                  size="sm" 
                  onClick={() => onNavigate('plan')}
                >
                  <Plus className="w-4 h-4 mr-1" /> New Trip
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => onNavigate('login')}>Sign In</Button>
                <Button variant="gradient" size="sm" onClick={() => onNavigate('signup')}>Register / Sign Up</Button>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-900 border border-slate-800"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-6 space-y-3">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => { onNavigate(link.id); setMobileOpen(false); }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold ${
                currentPage === link.id ? 'bg-sky-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <span className="text-xs text-slate-400">Currency:</span>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value as any)}
              className="bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg border border-slate-800"
            >
              {availableCurrencies.map((c: CurrencyConfig) => (
                <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>
          {user ? (
            <button
              onClick={() => { handleLogout(); setMobileOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-slate-900 flex items-center justify-between"
            >
              <span>Sign Out ({user.name})</span> <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Button variant="ghost" size="sm" className="w-full" onClick={() => { onNavigate('login'); setMobileOpen(false); }}>Sign In</Button>
              <Button variant="gradient" size="sm" className="w-full" onClick={() => { onNavigate('signup'); setMobileOpen(false); }}>Register</Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};