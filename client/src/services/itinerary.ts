import type { TripWizardState, LocationData } from '../types';
import { trains, busFrom } from '../data/fares.ts';

type Plan = TripWizardState;
export const monthNames = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2020, i, 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }),
);
export function today(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function nextMonthDate(month: string, base = today()) {
  const i = monthNames.indexOf(month);
  const year = Number(base.slice(0, 4)) + (i + 1 < Number(base.slice(5, 7)) ? 1 : 0);
  return [
    year,
    String(i + 1).padStart(2, '0'),
    i + 1 === Number(base.slice(5, 7)) ? base.slice(-2) : '01',
  ].join('-');
}
export function offset(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function prettyDate(iso: string, year = false) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: year ? 'numeric' : undefined,
  });
}
export function dates(s: Plan) {
  const start = s.departureDate || nextMonthDate(s.selectedMonth);
  return { start, end: offset(start, s.days - 1), past: start < today() };
}

const aliases: Record<string, string> = {
  Bangalore: 'bengaluru',
  Kochi: 'ernakulam',
  'New Delhi': 'delhi',
  Secunderabad: 'hyderabad',
};
function slug(p: LocationData, bus = false) {
  const key =
    aliases[p.name] ??
    p.name
      .toLowerCase()
      .replace(/[^a-z]+/g, '-')
      .replace(/^-|-$/g, '');
  if (bus && key === 'bengaluru') return 'bangalore';
  if (bus && key === 'tirupati') return 'tirupathi';

  return key;
}
export function localPair(a?: LocationData | null, b?: LocationData | null, bus = false) {
  if (a?.countryCode !== 'IN' || b?.countryCode !== 'IN') return '';
  const x = slug(a, bus),
    y = slug(b, bus);
  return x && y && x !== y ? x + '-to-' + y : '';
}
export function cheapest(pair: string) {
  const options = (trains[pair] || []).flatMap(([id, name, stations, rates]) =>
    Object.entries(rates).map(([code, price]) => ({ id, name, stations, code, price })),
  );
  return options.sort((a, b) => a.price - b.price)[0];
}
export function defaultFare(a: LocationData, b: LocationData, mode: string) {
  if (mode === 'Bus') {
    const price = busFrom[localPair(a, b, true)];
    return price
      ? { fareOverride: price, fareLabel: 'redBus · starting fare' }
      : { fareOverride: undefined, fareLabel: undefined };
  }
  const rate = mode === 'Train' ? cheapest(localPair(a, b)) : undefined;
  return { fareOverride: rate?.price, fareLabel: rate ? rate.id + ' · ' + rate.code : undefined };
}

export function updatePlan(old: Plan, change: Partial<Plan>): Plan {
  const s = { ...old, ...change };
  // Complete snapshots (reset, saved copy, undo) own all optional fields.
  if (change.destination && change.days != null && change.travelers != null)
    return { ...change, departureDate: change.departureDate || nextMonthDate(s.selectedMonth) } as Plan;
  if (change.departureDate) s.selectedMonth = monthNames[Number(change.departureDate.slice(5, 7)) - 1];
  else if (change.selectedMonth && change.selectedMonth !== old.selectedMonth)
    s.departureDate = nextMonthDate(change.selectedMonth);
  const time = s.departureDate !== old.departureDate || s.days !== old.days;
  const destination = s.destinationData !== old.destinationData;
  const size = s.travelers !== old.travelers;
  const journey =
    destination ||
    s.startingLocationData !== old.startingLocationData ||
    s.transportMode !== old.transportMode;
  if (
    time ||
    journey ||
    size ||
    s.transportOneWay !== old.transportOneWay ||
    'fareOverride' in change ||
    'returnTicket' in change
  )
    delete s.travelTotal;
  if (journey || s.transportOneWay || 'fareOverride' in change) delete s.returnTicket;
  if (time || destination || size || s.rooms !== old.rooms || 'nightlyHotelRate' in change) {
    delete s.stayTotal;
    if (s.hotelLabel && !change.hotelLabel) {
      delete s.hotelLabel;
    }
  }
  if ('fareOverride' in change && !change.fareLabel) delete s.fareLabel;
  if (change.stayTotal !== undefined && change.hotelLabel === undefined) delete s.hotelLabel;

  if (journey && s.startingLocationData && s.destinationData && !change.fareLabel) {
    Object.assign(s, defaultFare(s.startingLocationData, s.destinationData, s.transportMode));
  }
  return s;
}
