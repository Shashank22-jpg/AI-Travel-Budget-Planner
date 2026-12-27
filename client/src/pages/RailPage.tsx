import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Search, TrainFront } from 'lucide-react';
import { trains, trainLink, checked, railClasses } from '../data/fares';
import { cheapest } from '../services/itinerary';
import { irctc } from '../services/booking';
import { route, placeFor } from '../services/places';
import { useTrip } from '../context/TripContext';
import { original } from '../data/listings';

function city(slug: string) {
  if (slug === 'bengaluru') return 'Bangalore';
  if (slug === 'ernakulam') return 'Kochi';
  return slug[0].toUpperCase() + slug.slice(1);
}
const routes = Object.keys(trains).map((pair) => {
  const [a, b] = pair.split('-to-').map(city);
  const fare = cheapest(pair);
  return { a, b, pair, fare };
});
export function RailPage() {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const [query, filter] = useState('');
  const q = query
    .toLowerCase()
    .replace('bengaluru', 'bangalore')
    .replace('new delhi', 'delhi')
    .replace('vizag', 'visakhapatnam')
    .replace('secunderabad', 'hyderabad')
    .trim();
  const filtered = routes.filter(({ pair, a, b }) =>
    q
      .split(/\s+/)
      .every((word) =>
        [a, b, pair, ...trains[pair].flatMap((r) => r.slice(0, 3))]
          .join(' ')
          .toLowerCase()
          .includes(word),
      ),
  );
  return (
    <section className="wrap inner rail-page">
      <h1>Train fares</h1>
      <p>
        Published one-way fares per person on {checked}. Open a route to compare classes and plan the
        return trip.
      </p>
      <div className="filters">
        <label className="searchline">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search trains"
            placeholder="City, station or train number"
            value={query}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
        <a href={irctc} className="text-link" target="_blank" rel="noreferrer">
          Book on IRCTC <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="rail-grid">
        {filtered.map(({ a, b, pair, fare }) => (
          <article key={pair}>
            <h3>
              {a}
              <ArrowRight size={18} />
              {b}
            </h3>
            <div className="row">
              <span>
                <TrainFront size={17} />
                {fare.id} · {fare.stations}
              </span>
              <strong>{original(fare.price, 'INR')}</strong>
            </div>
            <p>
              {fare.name} · {railClasses[fare.code]}
            </p>
            <div className="row">
              <a href={trainLink(pair)} target="_blank" rel="noreferrer" className="text-link">
                ConfirmTkt <ArrowUpRight size={15} />
              </a>
              <a
                className="text-link"
                href="#/budget"
                onClick={() =>
                  set({
                    ...route(placeFor(a), placeFor(b), s.travelStyle),
                    transportMode: 'Train',
                    fareOverride: fare.price,
                    fareLabel: fare.id + ' · ' + fare.code,
                    travelTotal: undefined,
                    stayTotal: undefined,
                    hotelLabel: undefined,
                  })
                }
              >
                Plan trip <ArrowRight size={16} />
              </a>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty">No published fare here. Check the route and date on IRCTC.</div>
      )}
      <p className="note">
        Source · ConfirmTkt route pages. Availability and checkout prices can change.
      </p>
    </section>
  );
}
