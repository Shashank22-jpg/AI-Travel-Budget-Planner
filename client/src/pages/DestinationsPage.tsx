import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, Search } from 'lucide-react';
import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { picks } from '../services/places';
import type { Destination } from '../types';

export function DestinationCard({ dest: d }: { dest: Destination }) {
  const { format } = useCurrency();
  const { favorites, toggleFavorite } = useTrip();
  const saved = favorites.includes(d.id);
  return (
    <article
      className="photo"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          'perspective(800px) rotateX(' +
          (0.5 - (e.clientY - r.top) / r.height) * 8 +
          'deg) rotateY(' +
          ((e.clientX - r.left) / r.width - 0.5) * 9 +
          'deg) translateY(-3px)';
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
    >
      <a href={'#/destinations/' + d.id}>
        <img src={d.image} loading="lazy" alt="" />
        <div className="caption">
          <span>{d.country === 'United Arab Emirates' ? 'UAE' : d.country}</span>
          <h3>{d.name}</h3>
          <p>
            {format(d.averageDailyCost)} <span>/ day est.</span>
          </p>
        </div>
        <ArrowUpRight className="launch" size={22} />
      </a>
      <button
        className="heart"
        aria-label={(saved ? 'Remove from favorites: ' : 'Favorite ') + d.name}
        aria-pressed={saved}
        onClick={() => toggleFavorite(d.id)}
      >
        <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}

export function Featured() {
  const [start, setStart] = useState(0);
  return (
    <section className="wrap featured">
      <div className="section-head">
        <h2>Popular destinations</h2>
        <div className="arrows">
          <a href="#/destinations" className="text-link">
            View all <ArrowUpRight size={16} />
          </a>
          <button
            aria-label="Previous destinations"
            onClick={() => setStart((start - 1 + picks.length) % picks.length)}
          >
            <ArrowLeft />
          </button>
          <button aria-label="Next destinations" onClick={() => setStart((start + 1) % picks.length)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="gallery carousel" aria-live="polite">
        {Array.from({ length: 4 }, (_, i) => picks[(start + i) % picks.length]).map((d) => (
          <DestinationCard key={d.id} dest={d} />
        ))}
      </div>
    </section>
  );
}

export function DestinationsPage() {
  const [query, search] = useState(''),
    [group, choose] = useState('All');
  const { favorites } = useTrip();
  const choices = picks.filter(
    (d) =>
      [d.name, d.country, d.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()) &&
      (group === 'All' ||
        (group === 'Favorites'
          ? favorites.includes(d.id)
          : group === 'India'
            ? d.country === 'India'
            : d.country !== 'India')),
  );
  return (
    <section className="wrap inner">
      <h1>Destinations</h1>
      <p>Typical daily costs for one person, before the journey there.</p>
      <div className="filters">
        <div className="seg">
          {['All', 'India', 'International', 'Favorites'].map((g) => (
            <button key={g} aria-pressed={g === group} onClick={() => choose(g)}>
              {g}
            </button>
          ))}
        </div>
        <label className="searchline">
          <Search size={18} />
          <input
            type="search"
            value={query}
            placeholder="Search destinations"
            aria-label="Search destinations"
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="gallery">
        {choices.map((d) => (
          <DestinationCard key={d.id} dest={d} />
        ))}
      </div>
      {!choices.length && (
        <div className="empty">
          <p>
            {group === 'Favorites' && !query
              ? 'Tap the heart on a destination to keep it here.'
              : 'No matching guides. You can also search for a city in the planner.'}
          </p>
          <a className="text-link" href="#/home">
            Open planner <ArrowRight size={16} />
          </a>
        </div>
      )}
    </section>
  );
}
