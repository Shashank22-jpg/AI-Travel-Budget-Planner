import type { TripWizardState, LocationData } from '../types';
import { busCities, busFrom, busLink, trainLink, trains } from '../data/fares.ts';
import { dates, localPair } from './itinerary.ts';

export type Provider = { name: string; url: string; note?: string };
const query = (base: string, params: Record<string, string | number>) => {
  const u = new URL(base);
  for (const [key, v] of Object.entries(params)) u.searchParams.set(key, String(v));
  return u.toString();
};
const locationText = (p: LocationData) =>
  [...new Set([p.name, p.state, p.country].filter(Boolean))].join(', ');
export const irctc = 'https://www.irctc.co.in/nget/train-search';
// Use the selected service's stations, not an arbitrary station in the same city.
export function railSearch(
  pair: string,
  label: string | undefined,
  when: string,
  reverseOf?: [string, string | undefined],
) {
  const selected = (p: string, l?: string) => trains[p]?.find(([id]) => l?.startsWith(id + ' · '))?.[2];
  const stations =
    selected(pair, label) ??
    (reverseOf
      ? selected(...reverseOf)
          ?.split('–')
          .reverse()
          .join('–')
      : undefined);
  if (!stations) return;
  const [from, to] = stations.split('–');
  const date = when.split('-').reverse().join('-');
  const listing = 'src=' + from + '&dest=' + to + '&doj=' + date;
  return {
    stations,
    web: 'https://www.confirmtkt.com/rbooking/trains/from/' + from + '/to/' + to + '/' + date,
    app: 'https://t.confirmtkt.com/7pTNwS6sNrZJ?landOnListing' + encodeURIComponent('?' + listing),
  };
}
export function busSearch(pair: string, date?: string) {
  if (!busFrom[pair]) return 'https://www.redbus.in/';
  if (!date) return busLink(pair);
  const [[fromCityId, fromCityName], [toCityId, toCityName]] = pair
    .split('-to-')
    .map((key) => busCities[key]);
  const [year, month, day] = date.split('-');
  const onward = [
    day,
    'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(month) - 1],
    year,
  ].join('-');
  return query(busLink(pair), { fromCityId, fromCityName, toCityId, toCityName, onward, doj: onward });
}
export function booking(s: TripWizardState, mobile = false) {
  const a = s.startingLocationData!,
    b = s.destinationData!;
  const { start, end, past } = dates(s);
  const place = locationText(b),
    city = encodeURIComponent(place.replace(/, /g, '--').replace(/ /g, '-'));
  const train = localPair(a, b),
    bus = localPair(a, b, true);
  const text =
    'Flights from ' +
    locationText(a) +
    ' to ' +
    place +
    (!past ? ' on ' + start + (!s.transportOneWay ? ' returning ' + end : '') : '');
  const travel: Provider[] = [];
  if (s.transportMode === 'Train' && train) {
    const outbound = !past && railSearch(train, s.fareLabel, start);
    if (outbound) {
      travel.push({ name: 'ConfirmTkt · ' + outbound.stations, url: outbound.web });
      if (mobile) travel.push({ name: 'Open in app', url: outbound.app, note: 'ConfirmTkt app' });
      const back =
        !s.transportOneWay &&
        railSearch(localPair(b, a), s.returnTicket?.label, end, [train, s.fareLabel]);
      if (back) travel.push({ name: 'Return · ' + back.stations, url: back.web });
    } else if (trains[train])
      travel.push({ name: 'ConfirmTkt', url: trainLink(train), note: 'Choose your departure date' });
    travel.push({ name: 'IRCTC', url: irctc, note: 'Enter stations and dates' });
    if (!trains[train])
      travel.push({
        name: 'ixigo',
        url: 'https://www.ixigo.com/trains',
        note: 'Check direct trains and connections',
      });
  } else if (s.transportMode === 'Bus' && bus) {
    travel.push({
      name: 'redBus',
      url: busSearch(bus, past ? undefined : start),
      note: busFrom[bus] ? 'Check date and stops' : 'Enter route and dates',
    });
    const back = localPair(b, a, true);
    if (!s.transportOneWay && busFrom[back])
      travel.push({ name: 'redBus return', url: busSearch(back, past ? undefined : end) });
    travel.push({ name: 'AbhiBus', url: 'https://www.abhibus.com/' });
  } else if (s.transportMode === 'Car') {
    travel.push({
      name: 'Google Maps',
      url: query('https://www.google.com/maps/dir/', {
        api: 1,
        origin: locationText(a),
        destination: place,
        travelmode: 'driving',
      }),
    });
    if (train) travel.push({ name: 'MakeMyTrip Cabs', url: 'https://www.makemytrip.com/cabs/' });
  } else if (s.transportMode === 'Flight') {
    travel.push({
      name: 'Google Flights',
      url: query('https://www.google.com/travel/flights', { q: text, curr: 'INR' }),
      note: 'Check passengers and airports',
    });
    travel.push({ name: 'Skyscanner', url: 'https://www.skyscanner.co.in/' });
  } else
    travel.push({
      name: 'Rome2Rio',
      url:
        'https://www.rome2rio.com/s/' +
        encodeURIComponent(locationText(a)) +
        '/' +
        encodeURIComponent(place),
    });
  const stay: Provider[] =
    s.days <= 1
      ? []
      : [
          {
            name: 'Airbnb',
            url: query('https://www.airbnb.com/s/' + city + '/homes', {
              adults: s.travelers,
              ...(!past ? { checkin: start, checkout: end } : {}),
            }),
          },
          {
            name: 'Booking.com',
            url: query('https://www.booking.com/searchresults.html', {
              ss: place,
              group_adults: s.travelers,
              no_rooms: s.rooms,
              group_children: 0,
              ...(!past ? { checkin: start, checkout: end } : {}),
            }),
          },
        ];
  return { travel, stay, activities: tourism(b), train, bus };
}

const boards: Record<string, Provider> = {
  'IN:Goa': { name: 'Goa Tourism', url: 'https://goa-tourism.com/booking/evening_cruises/' },
  'IN:Manali': { name: 'Himachal Tourism', url: 'https://himachaltourism.gov.in/destination/manali/' },
  'IN:Kerala': { name: 'Kerala Tourism', url: 'https://www.keralatourism.org/' },
  'IN:Kochi': { name: 'Kerala Tourism', url: 'https://www.keralatourism.org/' },
  'IN:Hyderabad': {
    name: 'Telangana Tourism',
    url: 'https://www.tourism.telangana.gov.in/customized-boating-main',
  },
  'IN:Jaipur': {
    name: 'Rajasthan Tourism',
    url: 'https://www.tourism.rajasthan.gov.in/hawa-mahal.html',
  },
  'IN:Bangalore': {
    name: 'Karnataka Tourism',
    url: 'https://karnatakatourism.org/en/attractions/bannerghatta-national-park/',
  },
  'IN:Agra': { name: 'Taj Mahal tickets', url: 'https://www.tajmahal.gov.in/ticketing.aspx' },
  'IN:Delhi': { name: 'Delhi Tourism', url: 'https://delhitourism.gov.in/' },
  'ID:Bali': { name: 'Bali Tourism', url: 'https://lovebali.baliprov.go.id/' },
  'AE:Dubai': { name: 'Visit Dubai', url: 'https://www.visitdubai.com/en/' },
  'FR:Paris': { name: 'Paris tourism', url: 'https://parisjetaime.com/eng/' },
  'GB:London': { name: 'Visit London', url: 'https://www.visitlondon.com/' },
  'SG:Singapore': { name: 'Visit Singapore', url: 'https://www.visitsingapore.com/' },
};
export function tourism(place: LocationData): Provider[] {
  const board =
    boards[place.countryCode + ':' + place.name] ||
    (place.countryCode === 'IN'
      ? { name: 'Incredible India', url: 'https://www.incredibleindia.gov.in/' }
      : null);
  return [
    ...(board ? [board] : []),
    { name: 'GetYourGuide', url: query('https://www.getyourguide.com/s/', { q: locationText(place) }) },
  ];
}
