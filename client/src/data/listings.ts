import type { LocationData, TripWizardState } from '../types';
import { dates, offset } from '../services/itinerary.ts';

export interface Listing {
  name: string;
  details: string;
  price: number;
  unit: 'INR' | 'GBP' | 'EUR' | 'AED' | 'SGD' | 'IDR';
  url: string;
}
type Room = Listing & { single?: number; period?: [string, string] };
const hotels: Record<string, Room[]> = {
  'IN:Bangalore': [
    {
      name: 'Hotel Royal Inn',
      details: 'Deluxe · room only · tax extra',
      price: 2499,
      single: 1999,
      unit: 'INR',
      url: 'https://www.hotelroyalinnbangalore.com/tariff.html',
    },
  ],
  'IN:Delhi': [
    {
      name: 'New Delhi YMCA',
      details: 'Executive · breakfast and taxes included',
      price: 6245,
      single: 5090,
      unit: 'INR',
      url: 'https://www.newdelhiymca.in/hostel/book-now',
    },
  ],
  'IN:Mumbai': [
    {
      name: 'City Hotel Mumbai',
      details: 'Economy double · tax extra',
      price: 2000,
      single: 1600,
      unit: 'INR',
      url: 'https://cityhotelmumbai.com/tariff/',
    },
  ],
  'IN:Jaipur': [
    {
      name: 'Hotel Gangaur',
      details: 'AC deluxe · breakfast included · GST extra',
      price: 3000,
      single: 2500,
      unit: 'INR',
      url: 'https://www.rtdc.tourism.rajasthan.gov.in/Client/HotelDetails.aspx?HotelID=JaipurGangaur',
    },
  ],
  'IN:Udaipur': [
    {
      name: 'Hotel Kajri',
      details: 'Standard · breakfast included · GST extra',
      price: 1200,
      single: 1000,
      unit: 'INR',
      url: 'https://rtdc.tourism.rajasthan.gov.in/Client/HotelDetails.aspx?HotelID=UdaipurKajri',
    },
  ],
  'IN:Hyderabad': [
    {
      name: 'Hotel Saptagiri',
      details: 'Secunderabad · standard room with breakfast · GST extra',
      price: 3800,
      single: 3200,
      unit: 'INR',
      url: 'https://hotelsaptagiri.in/rooms.php',
    },
  ],
  'IN:Tirupati': [
    {
      name: 'Sri Venkateswara Guest House',
      details: 'Non-AC · TTD pilgrim allotment · per 24 hours',
      price: 150,
      unit: 'INR',
      url: 'https://www.tirumala.org/AccommodationAtTirupati.aspx',
    },
  ],
  'IN:Goa': [
    {
      name: 'Margao Residency',
      details: 'AC · breakfast included · GST extra',
      price: 2850,
      single: 2550,
      unit: 'INR',
      period: ['2026-12-23', '2027-01-01'],
      url: 'https://www.goa.gov.in/wp-content/uploads/2026/10/gtdc-organization-citizen-charter-2025.pdf#page=24',
    },
    {
      name: 'Margao Residency',
      details: 'AC · breakfast included · GST extra',
      price: 2750,
      single: 2400,
      unit: 'INR',
      period: ['2027-01-02', '2027-06-15'],
      url: 'https://www.goa.gov.in/wp-content/uploads/2026/10/gtdc-organization-citizen-charter-2025.pdf#page=24',
    },
  ],
  'IN:Manali': [
    {
      name: 'Hotel Ibex',
      details: 'Super Deluxe · room only · GST extra',
      price: 1200,
      unit: 'INR',
      period: ['2027-01-11', '2027-04-15'],
      url: 'https://www.hotelibexmanali.com/tariff-packages.php',
    },
  ],
  'ID:Bali': [
    {
      name: 'Bali Bohemia',
      details: 'One-bedroom villa · starting rate with tax and service',
      price: 1240000,
      unit: 'IDR',
      url: 'https://balibohemia.com/one-bedroom-villa',
    },
  ],
};
const tickets: Record<string, Listing[]> = {
  'IN:Bangalore': [
    {
      name: 'Bannerghatta Zoo',
      details: 'Indian adult · zoo only',
      price: 120,
      unit: 'INR',
      url: 'https://karnatakatourism.org/en/attractions/bannerghatta-national-park/',
    },
    {
      name: 'Zoo and Butterfly Park',
      details: 'Indian adult · combined admission',
      price: 170,
      unit: 'INR',
      url: 'https://karnatakatourism.org/en/attractions/bannerghatta-national-park/',
    },
  ],
  'IN:Jaipur': [
    {
      name: 'Jantar Mantar',
      details: 'Indian visitor',
      price: 50,
      unit: 'INR',
      url: 'https://jaipurtourism.co.in/jantar-mantar-jaipur',
    },
  ],
  'IN:Hyderabad': [
    {
      name: 'Salar Jung Museum',
      details: 'Indian adult over 18 · admission only',
      price: 50,
      unit: 'INR',
      url: 'https://salarjungmuseum.in/hours-and-admission/',
    },
  ],
  'IN:Agra': [
    {
      name: 'Taj Mahal',
      details: 'Indian adult · counter price excluding mausoleum · closed Fridays',
      price: 50,
      unit: 'INR',
      url: 'https://www.asiagracircle.in/visitor-information.html',
    },
  ],
  'ID:Bali': [
    {
      name: 'Ubud Monkey Forest',
      details: 'Adult admission',
      price: 130000,
      unit: 'IDR',
      url: 'https://monkeyforestubud.com/visit/',
    },
  ],
  'FR:Paris': [
    {
      name: 'Eiffel Tower',
      details: 'Lift to second floor · age 25+ · maximum price',
      price: 23.5,
      unit: 'EUR',
      url: 'https://www.toureiffel.paris/en/rates-offers/ticket-second-floor-lift',
    },
  ],
  'GB:London': [
    {
      name: 'British Museum',
      details: 'Permanent collection · special exhibitions extra',
      price: 0,
      unit: 'GBP',
      url: 'https://www.visitlondon.com/things-to-do/sightseeing/london-attraction/museum/free-museums-in-london',
    },
  ],
  'AE:Dubai': [
    {
      name: 'Dubai Frame',
      details: 'Adult admission',
      price: 50,
      unit: 'AED',
      url: 'https://dubaiframe.ae/en/plan-your-visit',
    },
  ],
  'SG:Singapore': [
    {
      name: 'OCBC Skyway',
      details: 'Non-resident adult · Gardens by the Bay',
      price: 14,
      unit: 'SGD',
      url: 'https://www.gardensbythebay.com.sg/en/things-to-do/attractions/ocbc-skyway.html',
    },
  ],
};
const key = (p: LocationData) => p.countryCode + ':' + (p.name === 'Bengaluru' ? 'Bangalore' : p.name);
export function admissions(p: LocationData): Listing[] {
  return tickets[key(p)] || [];
}
export function publishedRoom(s: TripWizardState) {
  if (!s.destinationData || s.days < 2 || s.travelers > 2 * s.rooms || s.rooms > s.travelers) return;
  const { start, end } = dates(s);
  const available = hotels[key(s.destinationData)] || [];
  const room = available.find(
    (r) => !r.period || (start >= r.period[0] && offset(end, -1) <= r.period[1]),
  );
  if (!room) return;
  const doubles = s.travelers - s.rooms;
  const singles = s.rooms - doubles;
  if (singles && !room.single && room.unit === 'INR' && room.name !== 'Sri Venkateswara Guest House')
    return;
  const total = (doubles * room.price + singles * (room.single ?? room.price)) * (s.days - 1);
  return {
    ...room,
    total,
    singles,
    doubles,
    price: singles === s.rooms && room.single ? room.single : room.price,
  };
}
export function original(price: number, unit: Listing['unit']) {
  return !price
    ? 'Free'
    : new Intl.NumberFormat(unit === 'INR' ? 'en-IN' : 'en-US', {
        style: 'currency',
        currency: unit,
        minimumFractionDigits: price % 1 === 0 ? 0 : 2,
      }).format(price);
}
