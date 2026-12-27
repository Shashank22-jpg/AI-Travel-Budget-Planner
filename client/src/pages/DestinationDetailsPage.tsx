import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useTrip } from '../context/TripContext';
import { distance, picks, placeFor, route } from '../services/places';
import { DestinationsPage } from './DestinationsPage';

export function DestinationDetailsPage({ id }: { id: string }) {
  const { format } = useCurrency();
  const { wizardState: s, updateWizardState: set } = useTrip();
  const d = picks.find((d) => d.id === id);
  if (!d) return <DestinationsPage />;
  const to = placeFor(d.name);
  const from = distance(s.startingLocationData!, to) ? s.startingLocationData! : s.destinationData!;
  return (
    <section className="wrap inner">
      <a className="text-link" href="#/destinations">
        <ArrowLeft size={17} /> Destinations
      </a>
      <div className="place-layout">
        <img src={d.image} alt={d.name} />
        <div>
          <p>{d.country}</p>
          <h1>{d.name}</h1>
          <p>{d.description}</p>
          <dl className="rows">
            <div>
              <dt>Daily estimate per person</dt>
              <dd>{format(d.averageDailyCost)}</dd>
            </div>
            <div>
              <dt>Peak season</dt>
              <dd>{d.peakSeason}</dd>
            </div>
            <div>
              <dt>Low season</dt>
              <dd>{d.offSeason}</dd>
            </div>
          </dl>
          <a className="primary" href="#/home" onClick={() => set(route(from, to, s.travelStyle))}>
            Plan a trip to {d.name}
            <ArrowRight size={18} />
          </a>
          <h2>Things to do</h2>
          <dl className="rows">
            {d.activities.map((a) => (
              <div key={a.id}>
                <dt>
                  {a.name}
                  <small>{a.duration}</small>
                </dt>
                <dd>{format(a.cost)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
