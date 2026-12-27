import { useEffect, useId, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { localLocations, searchGlobalLocations } from '../../services/geocodingService';
import type { LocationData } from '../../types';
import { distance } from '../../services/places';

export function LocationSearchInput({
  label,
  other,
  choose,
}: {
  label: string;
  other: LocationData;
  choose: (loc: LocationData) => void;
}) {
  const [query, search] = useState('');
  const [remote, setRemote] = useState<LocationData[]>([]);
  const [status, setStatus] = useState('');
  const [index, highlight] = useState(0);
  const id = useId();
  const local = localLocations(query);
  const results = [...local, ...remote.filter((p) => !local.some((l) => distance(p, l) < 10))]
    .filter((p) => distance(other, p) > 0)
    .slice(0, 8);
  useEffect(() => {
    setRemote([]);
    setStatus('');
    highlight(0);
    if (
      query.trim().length < 2 ||
      local.length >= 5 ||
      local.some((p) => p.name.toLowerCase() === query.trim().toLowerCase())
    )
      return;
    setStatus('Looking up cities…');
    const ctrl = new AbortController();
    const delay = window.setTimeout(async () => {
      try {
        const found = await searchGlobalLocations(query, ctrl.signal);
        if (!ctrl.signal.aborted) {
          setRemote(found);
          setStatus('');
        }
      } catch {
        if (!ctrl.signal.aborted) setStatus('City search is offline. Try a nearby city.');
      }
    }, 400);
    return () => {
      ctrl.abort();
      clearTimeout(delay);
    };
  }, [query]);
  return (
    <div className="lookup">
      <div className="searchline">
        <Search size={18} />
        <input
          autoFocus
          autoComplete="off"
          value={query}
          onChange={(e) => search(e.target.value)}
          aria-label={label + ' city'}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={id}
          aria-expanded="true"
          aria-activedescendant={results.length ? id + index : undefined}
          placeholder="Search city or country"
          onKeyDown={(e) => {
            if (!results.length) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
              highlight(next);
              document.getElementById(id + next)?.scrollIntoView({ block: 'nearest' });
            }
            if (e.key === 'Enter' && results[index]) {
              e.preventDefault();
              choose(results[index]);
            }
          }}
        />
      </div>
      <div className="options" id={id} role="listbox" aria-label="Cities">
        {results.map((place, i) => (
          <button
            type="button"
            key={place.displayName + place.latitude + i}
            id={id + i}
            role="option"
            aria-selected={i === index}
            onMouseEnter={() => highlight(i)}
            onClick={() => choose(place)}
          >
            <MapPin size={16} />
            <span>
              {place.name}
              <small>{[place.state, place.country].filter(Boolean).join(', ')}</small>
            </span>
          </button>
        ))}
      </div>
      {!results.length && (
        <p role="status">{status || 'Choose a different city or try another spelling.'}</p>
      )}
      {remote.length > 0 && (
        <small>
          Location data by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
        </small>
      )}
    </div>
  );
}
