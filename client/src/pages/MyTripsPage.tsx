import { ArrowLeft, ArrowRight, Bookmark, Download, Plus, Trash2 } from 'lucide-react';
import { TripLinks } from '../components/common/BookingDesk';
import { ProfileSettingsPage } from './ProfileSettingsPage';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { TripResultsPage } from './TripResultsPage';
import { DestinationCard } from './DestinationsPage';
import { picks, blankTrip } from '../services/places';
import type { SavedTrip } from '../types';

function picture(trip: SavedTrip) {
  return picks.find((d) => d.id === trip.destinationId)?.image || '/globe.webp';
}

export function MyTripsPage({ id }: { id?: string }) {
  const { savedTrips, favorites, deleteTrip, updateWizardState: set, resetWizardState } = useTrip();
  const { format } = useCurrency();
  const item = savedTrips.find((t) => t.id === id);
  const s = item?.plan;
  function remove(t: SavedTrip) {
    if (confirm('Delete “' + t.title + '” from this device?')) {
      deleteTrip(t.id);
      if (id) location.hash = '/trips';
    }
  }
  if (item)
    return (
      <section className="wrap inner saved">
        <a className="text-link" href="#/trips">
          <ArrowLeft size={17} /> My trips
        </a>
        <h1>{item.title}</h1>
        <p>
          {item.startingLocation} to {item.destinationName} · {item.startDate} · {item.travelers}{' '}
          {item.travelers === 1 ? 'traveler' : 'travelers'}
        </p>
        <div className="budget-layout">
          <div className="saved-info">
            <img src={picture(item)} alt={item.destinationName} />
            {s && (
              <dl className="rows">
                <div>
                  <dt>
                    {s.transportMode} {s.fareLabel}
                  </dt>
                  <dd>
                    {s.transportOneWay
                      ? 'One way'
                      : s.returnTicket
                        ? 'Return · ' + s.returnTicket.label
                        : 'Round trip'}
                  </dd>
                </div>
                {s.days > 1 && (
                  <div>
                    <dt>{s.hotelLabel || (s.stayTotal != null ? 'Stay' : s.accommodationType)}</dt>
                    <dd>
                      {s.rooms} {s.rooms === 1 ? 'room' : 'rooms'} · {s.days - 1}{' '}
                      {s.days === 2 ? 'night' : 'nights'}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Meals per person per day</dt>
                  <dd>{format(s.dailyFoodCostPerPerson)}</dd>
                </div>
                {[...s.selectedActivities, ...s.customActivities].map((a) => (
                  <div key={a.id}>
                    <dt>{a.name}</dt>
                    <dd>{format(a.cost * s.travelers)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {s?.startingLocationData && s.destinationData && <TripLinks plan={s} />}
            <div className="saved-actions">
              {s && (
                <a className="dark-btn" href="#/budget" onClick={() => set({ ...blankTrip(), ...s })}>
                  Edit a copy <ArrowRight size={16} />
                </a>
              )}
              <a
                className="text-link"
                href={
                  'data:application/json;charset=utf-8,' +
                  encodeURIComponent(JSON.stringify(item, null, 2))
                }
                download={item.id + '.json'}
              >
                <Download size={17} /> Export JSON
              </a>
              <button className="text-link" onClick={() => remove(item)}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
          <TripResultsPage trip={item} />
        </div>
      </section>
    );
  return (
    <section className="wrap inner trips">
      <div className="row">
        <h1>My trips</h1>
        <a className="dark-btn" href="#/home" onClick={resetWizardState}>
          <Plus size={17} /> New trip
        </a>
      </div>
      <p>Saved in this browser on this device.</p>
      <ProfileSettingsPage />
      {savedTrips.length ? (
        <div className="trip-list">
          {savedTrips.map((t) => (
            <article className="saved-item" key={t.id}>
              <a href={'#/trips/' + t.id}>
                <img src={picture(t)} alt="" />
                <div>
                  <h3>{t.title}</h3>
                  <p>
                    {t.startingLocation} · {t.startDate} · {t.travelers}{' '}
                    {t.travelers === 1 ? 'traveler' : 'travelers'}
                  </p>
                </div>
                <strong>{format(t.breakdown.total)}</strong>
              </a>
              <button className="icon-btn" aria-label={'Delete ' + t.title} onClick={() => remove(t)}>
                <Trash2 size={16} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Bookmark />
          <h2>No trips saved yet</h2>
          <p>Choose a route and save your first budget.</p>
          <a className="text-link" href="#/home">
            Go to planner <ArrowRight size={16} />
          </a>
        </div>
      )}
      {favorites.length > 0 && (
        <>
          <h2>Favorite destinations</h2>
          <div className="gallery">
            {picks
              .filter((d) => favorites.includes(d.id))
              .map((d) => (
                <DestinationCard key={d.id} dest={d} />
              ))}
          </div>
        </>
      )}
    </section>
  );
}
