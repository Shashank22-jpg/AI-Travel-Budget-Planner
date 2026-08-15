import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, Clock, Trash2, Globe, Sparkles } from 'lucide-react';
import { LocationData } from '../../types';
import { 
  searchGlobalLocations, 
  getRecentSearches, 
  addRecentSearch, 
  removeRecentSearch 
} from '../../services/geocodingService';
import { Badge } from '../ui/Badge';

interface LocationSearchInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onSelectLocation: (location: LocationData) => void;
  className?: string;
}

const POPULAR_QUICK_CHIPS: LocationData[] = [
  { name: 'Goa', country: 'India', countryCode: 'IN', latitude: 15.2993, longitude: 74.124, displayName: 'Goa, India', flag: '🇮🇳', type: 'State' },
  { name: 'Manali', country: 'India', countryCode: 'IN', latitude: 32.2432, longitude: 77.1892, displayName: 'Manali, Himachal Pradesh, India', flag: '🇮🇳', type: 'Town' },
  { name: 'Paris', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, displayName: 'Paris, Île-de-France, France', flag: '🇫🇷', type: 'City' },
  { name: 'Tokyo', country: 'Japan', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503, displayName: 'Tokyo, Japan', flag: '🇯🇵', type: 'City' },
  { name: 'Bali', country: 'Indonesia', countryCode: 'ID', latitude: -8.4095, longitude: 115.1889, displayName: 'Bali, Indonesia', flag: '🇮🇩', type: 'Island' },
  { name: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708, displayName: 'Dubai, UAE', flag: '🇦🇪', type: 'City' },
  { name: 'New York', country: 'United States', countryCode: 'US', latitude: 40.7128, longitude: -74.006, displayName: 'New York City, USA', flag: '🇺🇸', type: 'City' },
  { name: 'Rome', country: 'Italy', countryCode: 'IT', latitude: 41.9028, longitude: 12.4964, displayName: 'Rome, Italy', flag: '🇮🇹', type: 'City' }
];

export const LocationSearchInput: React.FC<LocationSearchInputProps> = ({
  label,
  placeholder = 'Search destination (e.g. Paris, Tokyo, Goa)...',
  value = '',
  onSelectLocation,
  className = ''
}) => {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<LocationData[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchGlobalLocations(query);
        setResults(data);
        if (data.length === 0) {
          setError('No destinations found. Try searching for a city, country, or landmark.');
        }
      } catch (err: any) {
        setError(err.message || 'Unable to search destinations right now. Please try again.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (loc: LocationData) => {
    setQuery(loc.displayName || loc.name);
    setIsOpen(false);
    const updatedRecents = addRecentSearch(loc);
    setRecentSearches(updatedRecents);
    onSelectLocation(loc);
  };

  const handleRemoveRecent = (displayName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removeRecentSearch(displayName);
    setRecentSearches(updated);
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && <label className="block text-xs font-semibold text-slate-300 mb-2">{label}</label>}

      <div className="relative">
        <Search className="w-5 h-5 text-slate-500 absolute left-4 top-3.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={e => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-11 pr-10 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
        />

        {query ? (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              setError(null);
            }}
            className="absolute right-3 top-3.5 text-slate-500 hover:text-white p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        ) : loading ? (
          <Loader2 className="w-4 h-4 text-sky-400 animate-spin absolute right-3 top-3.5" />
        ) : null}
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto animate-fade-in divide-y divide-slate-800/60">
          
          {loading && (
            <div className="p-4 flex items-center justify-center gap-3 text-xs text-sky-400 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" /> Searching global geographic databases...
            </div>
          )}

          {!loading && error && (
            <div className="p-4 text-xs text-amber-400 bg-amber-500/10 text-center">
              {error}
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="p-2 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Matching Destinations
              </div>
              {results.map((loc, i) => (
                <div
                  key={i}
                  onClick={() => handleSelect(loc)}
                  className="p-3 rounded-xl hover:bg-slate-800/80 cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{loc.flag || '📍'}</span>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">
                        {loc.name}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{loc.displayName}</p>
                    </div>
                  </div>
                  <Badge variant="slate" className="text-[10px]">{loc.type || loc.country}</Badge>
                </div>
              ))}
            </div>
          )}

          {!query.trim() && recentSearches.length > 0 && (
            <div className="p-2 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" /> Recent Searches
              </div>
              {recentSearches.map((loc, i) => (
                <div
                  key={i}
                  onClick={() => handleSelect(loc)}
                  className="p-2.5 rounded-xl hover:bg-slate-800/80 cursor-pointer transition-colors flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 text-slate-200">
                    <span>{loc.flag || '📍'}</span>
                    <span className="font-semibold">{loc.name}</span>
                    <span className="text-slate-500">({loc.country})</span>
                  </div>
                  <button
                    onClick={(e) => handleRemoveRecent(loc.displayName, e)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {!query.trim() && (
            <div className="p-3 space-y-2">
              <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-teal-400" /> Popular Quick Destinations
              </div>
              <div className="flex flex-wrap gap-2">
                {POPULAR_QUICK_CHIPS.map(chip => (
                  <button
                    key={chip.name}
                    onClick={() => handleSelect(chip)}
                    className="text-xs bg-slate-950 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5"
                  >
                    <span>{chip.flag}</span>
                    <span>{chip.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};