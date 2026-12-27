import {
  ArrowUpRight,
  TrainFront,
  BedDouble,
  Ticket,
  Check,
  Plus,
  Info,
  Plane,
  Bus,
  Car,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTrip } from '../../context/TripContext';
import { useCurrency } from '../../context/CurrencyContext';
import { booking, tourism, type Provider } from '../../services/booking';
import { railClasses, trains, busFrom, checked, trainLink } from '../../data/fares';
import { admissions, original, publishedRoom } from '../../data/listings';
import { dates, prettyDate, localPair } from '../../services/itinerary';
import { calculateTripBudget } from '../../services/calculationEngine';
import type { LocationData, TripWizardState, TransportMode } from '../../types';

export function Providers({ links }: { links: Provider[] }) {
  return (
    <div className="providers">
      {links.map(({ name, url, note }) => (
        <a key={name} href={url} title={note} target="_blank" rel="noopener noreferrer">
          {name}
          <ArrowUpRight size={16} />
        </a>
      ))}
    </div>
  );
}

export function TripLinks({ plan }: { plan: TripWizardState }) {
  const { travel, stay, activities } = booking(plan, window.matchMedia('(pointer: coarse)').matches);
  return (
    <div className="trip-links">
      <h2>Booking links</h2>
      <p>Check the route, dates and price before paying on the provider’s site.</p>
      <Providers links={[...travel, ...stay, ...activities]} />
    </div>
  );
}

function Checkout({ kind }: { kind: 'travelTotal' | 'stayTotal' }) {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const total = s[kind];
  const [raw, input] = useState('');
  const [open, toggle] = useState(false);
  const name = kind === 'travelTotal' ? 'travel' : 'hotel';
  const valid = /^\d{1,9}(\.\d{1,2})?$/.test(raw);
  const { format } = useCurrency();
  if (total != null && !open)
    return (
      <>
        <div className="quote-done">
          <Check size={18} />
          <span>
            {name === 'hotel' && s.hotelLabel ? 'Published stay' : 'Group total entered'}{' '}
            <strong>{format(total)}</strong>
          </span>
          <button
            onClick={() => {
              set(
                kind === 'travelTotal'
                  ? { travelTotal: undefined }
                  : { stayTotal: undefined, hotelLabel: undefined },
              );
              input('');
              toggle(false);
            }}
          >
            Remove
          </button>
        </div>
        <button
          className="enter-quote text-link"
          onClick={() => {
            input(name === 'hotel' && s.hotelLabel ? '' : String(total));
            toggle(true);
          }}
        >
          {name === 'hotel' && s.hotelLabel ? 'Enter final hotel total' : 'Edit total'}
        </button>
      </>
    );
  return open ? (
    <form
      className="quote-input"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) {
          set({ [kind]: Number(raw) });
          toggle(false);
          input('');
        }
      }}
    >
      <label>
        Final {name} total in INR
        <input
          autoFocus
          inputMode="decimal"
          value={raw}
          onChange={(e) => input(e.target.value)}
          placeholder="0.00"
          required
          maxLength={12}
        />
      </label>
      <button className="dark-btn" disabled={!valid}>
        Apply
      </button>
      <button className="text-link" type="button" onClick={() => toggle(false)}>
        Cancel
      </button>
      <small>
        For the entire group, including {name === 'hotel' ? 'all nights, rooms' : 'all tickets'} and
        taxes. Enter up to two decimal places.
      </small>
    </form>
  ) : (
    <button className="enter-quote text-link" onClick={() => toggle(true)}>
      <Plus size={15} /> Enter final {name} total
    </button>
  );
}

const icons = { Train: TrainFront, Bus: Bus, Flight: Plane, Car: Car, Bike: Car, Metro: TrainFront };
function RailOptions({ pair, back = false }: { pair: string; back?: boolean }) {
  const { wizardState: s, updateWizardState: set } = useTrip();
  return (
    <>
      {trains[pair].map(([id, name, stations, fares]) => (
        <div className="train-option" key={id}>
          <div className="service-line">
            <strong>
              {id} · {name}
            </strong>
            <span>{stations}</span>
          </div>
          <div className="rail-prices">
            {Object.entries(fares)
              .sort((a, b) => a[1] - b[1])
              .map(([code, price]) => {
                const fareLabel = id + ' · ' + code;
                return (
                  <button
                    key={code}
                    title={railClasses[code]}
                    aria-label={(back ? 'Return ' : '') + id + ' ' + railClasses[code] + ' ₹' + price}
                    aria-pressed={
                      (back
                        ? s.returnTicket?.label === fareLabel
                        : s.fareLabel === fareLabel && s.fareOverride === price) && s.travelTotal == null
                    }
                    onClick={() =>
                      set(
                        back
                          ? { returnTicket: { label: fareLabel, price } }
                          : { fareLabel, fareOverride: price },
                      )
                    }
                  >
                    <span>{code}</span> {original(price, 'INR')}
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </>
  );
}
function Travel() {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const { travel, train, bus } = booking(s, window.matchMedia('(pointer: coarse)').matches);
  const reverse = localPair(s.destinationData, s.startingLocationData);
  const records = trains[train];
  const listing = s.transportMode === 'Train' && records;
  const busMin = s.transportMode === 'Bus' && busFrom[bus];
  return (
    <>
      <div className="mode-list">
        {s.destination!.transportOptions.map(({ mode }) => {
          const Icon = icons[mode as TransportMode];
          return (
            <button
              key={mode}
              aria-pressed={mode === s.transportMode}
              onClick={() => {
                if (mode !== s.transportMode) set({ transportMode: mode, fareOverride: undefined });
              }}
            >
              <Icon size={17} /> {mode}
            </button>
          );
        })}
      </div>
      {listing ? (
        <>
          <div className="source-info">
            <a href={trainLink(train)} target="_blank" rel="noreferrer">
              ConfirmTkt <ArrowUpRight size={13} />
            </a>{' '}
            · {checked} · one way per person
          </div>
          <RailOptions pair={train} />
          {s.fareLabel && !s.transportOneWay && trains[reverse] && s.travelTotal == null && (
            <details className="return-fares" key={s.fareLabel}>
              <summary>
                {s.returnTicket
                  ? 'Return · ' + s.returnTicket.label + ' · ' + original(s.returnTicket.price, 'INR')
                  : 'Choose a different return fare'}
              </summary>
              <a href={trainLink(reverse)} target="_blank" rel="noreferrer">
                Return fares on ConfirmTkt <ArrowUpRight size={14} />
              </a>
              <RailOptions pair={reverse} back />
              {s.returnTicket && (
                <button className="text-link" onClick={() => set({ returnTicket: undefined })}>
                  Estimate return at the outbound fare
                </button>
              )}
            </details>
          )}
          <p className="note">
            Select a class to use its published fare. Confirm running days, seat availability and fees
            for your date.
          </p>
        </>
      ) : busMin ? (
        <div className="train-option">
          <div className="service-line">
            <strong>redBus · from {original(busMin, 'INR')}</strong>
            <button
              className="text-link"
              onClick={() => set({ fareLabel: 'redBus · starting fare', fareOverride: busMin })}
            >
              Use fare
            </button>
          </div>
          <p className="note">
            Lowest published one-way fare per person on {checked}. Prices vary by date and operator.
          </p>
        </div>
      ) : (
        <p className="note">
          {s.transportMode === 'Train'
            ? 'No direct fare on file. Check stations and connections with the operator.'
            : s.transportMode === 'Flight'
              ? 'Choose airports and passengers on the flight site to check the final fare.'
              : 'Check the route and price with the provider.'}
        </p>
      )}
      <Providers links={travel} />
      <Checkout
        key={[
          s.startingLocation,
          s.destinationData?.name,
          s.transportMode,
          s.departureDate,
          s.days,
          s.travelers,
          s.transportOneWay,
        ].join('-')}
        kind="travelTotal"
      />
    </>
  );
}

function Hotels() {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const { stay } = booking(s);
  const room = publishedRoom(s);
  const { rates } = useCurrency();
  const { start, end } = dates(s);
  if (s.days === 1)
    return (
      <p className="note">
        A day trip has no overnight stay. Increase the number of days to search for rooms.
      </p>
    );
  return (
    <>
      <div className="service-line">
        <strong>
          {prettyDate(start)} – {prettyDate(end, true)}
        </strong>
        <span>
          {s.rooms} {s.rooms === 1 ? 'room' : 'rooms'} · {s.days - 1} {s.days === 2 ? 'night' : 'nights'}
        </span>
      </div>
      {room ? (
        <div className="published">
          <div>
            <a target="_blank" rel="noopener noreferrer" href={room.url}>
              {room.name} <ArrowUpRight size={16} />
            </a>
            <p>{room.details}</p>
            <small>
              {room.doubles && room.singles
                ? room.singles + ' single + ' + room.doubles + ' double'
                : (room.single ? (room.doubles ? 'Double' : 'Single') + ' occupancy · ' : '') +
                  original(room.price, room.unit) +
                  ' per night'}
            </small>
          </div>
          <button
            disabled={s.hotelLabel === room.name}
            onClick={() =>
              set({
                hotelLabel: room.name,
                stayTotal: Math.round((room.total / rates.values[room.unit]) * 100) / 100,
              })
            }
          >
            <span>{original(room.total, room.unit)}</span>
            {s.hotelLabel === room.name ? 'Applied' : 'Use stay price'}
          </button>
        </div>
      ) : null}
      <p className="note">
        {room ? 'Published tariff checked ' + checked + '. ' : ''}Check availability and the total for
        all guests, including taxes and cleaning fees.
      </p>
      <Providers
        links={
          s.destinationData?.name === 'Goa'
            ? [...stay, { name: 'Goa Tourism', url: 'https://goa-tourism.com/stay-in-goa/' }]
            : stay
        }
      />
      <Checkout
        kind="stayTotal"
        key={[s.destinationData?.name, start, end, s.rooms, s.travelers].join('-')}
      />
    </>
  );
}

export function Attractions({ place, readOnly = false }: { place: LocationData; readOnly?: boolean }) {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const { rates } = useCurrency();
  const list = admissions(place);
  return (
    <>
      {list.map((a) => {
        const id = 'admission-' + a.name;
        const applied = s.selectedActivities.some((x) => x.id === id);
        return (
          <div className="published" key={id}>
            <div>
              <a href={a.url} target="_blank" rel="noopener noreferrer">
                {a.name} <ArrowUpRight size={16} />
              </a>
              <p>{a.details}</p>
            </div>
            {readOnly ? (
              <strong>{original(a.price, a.unit)}</strong>
            ) : (
              <button
                aria-pressed={applied}
                onClick={() => {
                  const rest = s.selectedActivities.filter((x) => x.reference !== a.url);
                  set({
                    selectedActivities: applied
                      ? rest
                      : [
                          ...rest,
                          {
                            id,
                            name: a.name,
                            category: 'Sightseeing',
                            cost: Math.round((a.price / rates.values[a.unit]) * 100) / 100,
                            duration: '',
                            reference: a.url,
                            rateDate: rates.asOf,
                          },
                        ],
                  });
                }}
              >
                <span>{original(a.price, a.unit)}</span>
                {applied ? 'Remove' : 'Add ticket'}
              </button>
            )}
          </div>
        );
      })}
      <p className="note">
        {list.length
          ? 'Published admission per person · ' +
            checked +
            '. ' +
            (!readOnly ? 'Each ticket applies to all travelers.' : '')
          : 'See the tourism provider for current ticket prices.'}
      </p>
      <Providers links={tourism(place)} />
    </>
  );
}

export function BookingDesk({
  editTravel,
  editStay,
  activities,
}: {
  editTravel: ReactNode;
  editStay: ReactNode;
  activities: ReactNode;
}) {
  const [tab, choose] = useState(0);
  const { wizardState: s } = useTrip();
  const { format, rates, currency } = useCurrency();
  const b = calculateTripBudget(s);
  const { past } = dates(s);
  const status = [
    s.travelTotal != null
      ? 'Entered total'
      : s.fareLabel
        ? s.transportOneWay
          ? 'Published fare'
          : s.returnTicket
            ? 'Published fares in both directions'
            : 'Published outbound · return estimated'
        : s.fareOverride != null
          ? 'Your fare'
          : 'Distance estimate',
    s.days === 1
      ? 'Day trip'
      : s.hotelLabel
        ? 'Published tariff'
        : s.stayTotal != null
          ? 'Entered total'
          : s.exactRoomRate
            ? 'Your rate'
            : s.destination?.isCustomLocation
              ? 'Regional estimate'
              : 'Seasonal estimate',
    s.selectedActivities.length + s.customActivities.length + ' selected',
  ];
  return (
    <section className="desk">
      <div className="desk-tabs">
        {['Travel', 'Hotels', 'Activities'].map((name, i) => {
          const Icon = [icons[s.transportMode] ?? Plane, BedDouble, Ticket][i];
          return (
            <button key={name} aria-pressed={i === tab} onClick={() => choose(i)}>
              <span>
                <Icon size={17} />
                {name}
              </span>
              <strong>{format([b.transportation, b.accommodation, b.activities][i])}</strong>
            </button>
          );
        })}
      </div>
      <div className="desk-body" key={tab}>
        {past && <p className="notice">Your departure date has passed. Update it before booking.</p>}
        {tab === 0 ? <Travel /> : tab === 1 ? <Hotels /> : <Attractions place={s.destinationData!} />}
        <div className="cost-source">
          <Info size={15} />
          {status[tab]}
        </div>
        {tab === 0 && s.travelTotal == null && editTravel}
        {tab === 1 && s.days > 1 && s.stayTotal == null && editStay}
        {tab === 2 && activities}
        <p className="note provider-note">
          Booking opens with the provider. Confirm dates, guests and price there before paying.
          {(currency !== 'INR' || tab !== 0) && (
            <>
              {' '}
              <a href="https://frankfurter.dev" target="_blank" rel="noreferrer">
                FX rates
              </a>{' '}
              · {rates.fallback ? 'offline reference' : 'as of'} {prettyDate(rates.asOf, true)}.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
