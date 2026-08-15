import { LocationData } from '../types';

const SEARCH_CACHE = new Map<string, LocationData[]>();
const RECENT_SEARCHES_KEY = 'travel_ai_recent_searches';

const QUERY_ALIASES: Record<string, string> = {
  'nyc': 'New York City, USA',
  'new york': 'New York City, USA',
  'la': 'Los Angeles, USA',
  'sf': 'San Francisco, USA',
  'bombay': 'Mumbai, India',
  'madras': 'Chennai, India',
  'calcutta': 'Kolkata, India',
  'bangalore': 'Bengaluru, Karnataka, India',
  'goa': 'Goa, India',
  'manali': 'Manali, Himachal Pradesh, India',
  'kashmir': 'Srinagar, Jammu and Kashmir, India',
  'hyd': 'Hyderabad, Telangana, India',
  'dubai': 'Dubai, United Arab Emirates',
  'tokyo': 'Tokyo, Japan',
  'paris': 'Paris, Île-de-France, France',
  'london': 'London, United Kingdom',
  'rome': 'Rome, Italy',
  'bali': 'Bali, Indonesia',
  'singapore': 'Singapore',
  'kathmandu': 'Kathmandu, Nepal',
  'maldives': 'Male, Maldives',
  'santorini': 'Santorini, Greece',
  'reykjavik': 'Reykjavik, Iceland',
  'kyoto': 'Kyoto, Japan',
  'cape town': 'Cape Town, South Africa'
};

export function getCountryFlag(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export async function searchGlobalLocations(query: string): Promise<LocationData[]> {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed || trimmed.length < 2) return [];

  const normalizedQuery = QUERY_ALIASES[trimmed] || query;
  const cacheKey = normalizedQuery.toLowerCase();

  if (SEARCH_CACHE.has(cacheKey)) {
    return SEARCH_CACHE.get(cacheKey)!;
  }

  const localCacheKey = `geo_cache_${cacheKey}`;
  const cachedLocal = localStorage.getItem(localCacheKey);
  if (cachedLocal) {
    try {
      const parsed = JSON.parse(cachedLocal);
      SEARCH_CACHE.set(cacheKey, parsed);
      return parsed;
    } catch (e) {}
  }

  try {
    let results: any[] = [];
    
    try {
      const resp = await fetch(`/api/geocoding/search?q=${encodeURIComponent(normalizedQuery)}`);
      if (resp.ok) {
        results = await resp.json();
      }
    } catch (err) {
      // Backend fallback to direct Nominatim API
    }

    if (!results || results.length === 0) {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(normalizedQuery)}&addressdetails=1&limit=8`;
      const nomResp = await fetch(nomUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'TravelBudgetAI/2.5'
        }
      });
      if (nomResp.ok) {
        results = await nomResp.json();
      }
    }

    const locations: LocationData[] = results.map((item: any) => {
      const addr = item.address || {};
      const name = addr.city || addr.town || addr.village || addr.tourism || addr.historic || item.name || normalizedQuery;
      const city = addr.city || addr.town || addr.municipality || addr.village;
      const state = addr.state || addr.region || addr.province || addr.county;
      const country = addr.country || 'Global';
      const countryCode = (addr.country_code || '').toUpperCase();
      const flag = getCountryFlag(countryCode);
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);

      let displayName = item.display_name;
      if (displayName.length > 60) {
        const parts = [name, city, state, country].filter((p, idx, arr) => p && arr.indexOf(p) === idx);
        displayName = parts.join(', ');
      }

      return {
        name: name.split(',')[0],
        city,
        state,
        country,
        countryCode,
        latitude: isNaN(lat) ? 0 : lat,
        longitude: isNaN(lon) ? 0 : lon,
        displayName,
        flag,
        type: item.type || item.class || 'Location'
      };
    });

    const uniqueLocations = locations.filter((loc, idx, self) => 
      idx === self.findIndex(t => t.displayName === loc.displayName)
    );

    SEARCH_CACHE.set(cacheKey, uniqueLocations);
    try {
      localStorage.setItem(localCacheKey, JSON.stringify(uniqueLocations));
    } catch (e) {}

    return uniqueLocations;
  } catch (error) {
    console.error('Geocoding search failed:', error);
    throw new Error('Unable to search destinations right now. Please try again.');
  }
}

export function getRecentSearches(): LocationData[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function addRecentSearch(location: LocationData): LocationData[] {
  try {
    const current = getRecentSearches();
    const filtered = current.filter(l => l.displayName !== location.displayName);
    const updated = [location, ...filtered].slice(0, 5);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
}

export function removeRecentSearch(displayName: string): LocationData[] {
  try {
    const current = getRecentSearches();
    const updated = current.filter(l => l.displayName !== displayName);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
}