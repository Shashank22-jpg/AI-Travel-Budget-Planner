import { places } from './places';
import type { LocationData } from '../types';
const aliases: Record<string, string> = {
  bengaluru: 'bangalore',
  bombay: 'mumbai',
  'new delhi': 'delhi',
  hyd: 'hyderabad',
  nyc: 'new york',
  vizag: 'visakhapatnam',
  kashmir: 'srinagar',
  uae: 'united arab emirates',
  usa: 'united states',
  uk: 'united kingdom',
};
export function localLocations(query: string) {
  const term = query.toLowerCase().trim();
  const needle = aliases[term] || term;
  return places
    .filter(
      (p) => p.displayName.toLowerCase().includes(needle) || p.countryCode?.toLowerCase() === needle,
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(needle)) -
        Number(a.name.toLowerCase().startsWith(needle)),
    );
}
export async function searchGlobalLocations(
  query: string,
  signal?: AbortSignal,
): Promise<LocationData[]> {
  const args = new URLSearchParams({ name: query.trim(), count: '8', language: 'en', format: 'json' });
  const response = await fetch('https://geocoding-api.open-meteo.com/v1/search?' + args, { signal });
  if (!response.ok) throw Error('Search unavailable');
  const data = await response.json();
  return (data.results || []).map(
    (p: {
      name: string;
      admin1?: string;
      country: string;
      country_code: string;
      latitude: number;
      longitude: number;
    }) => ({
      name: p.name,
      country: p.country || '',
      countryCode: p.country_code,
      latitude: p.latitude,
      longitude: p.longitude,
      state: p.admin1,
      displayName: [...new Set([p.name, p.admin1, p.country].filter(Boolean))].join(', '),
    }),
  );
}
