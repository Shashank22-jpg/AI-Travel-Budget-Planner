import type { LocationData, TransportMode, TravelStyle, TripWizardState } from '../types';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';
import { calculateHaversineDistance } from './calculationEngine';
import { getOrSynthesizeDestination } from './destinationService';

type PlaceRow = [string, string, number, number];
const countries: Record<string, string> = {
  IN: 'India',
  ID: 'Indonesia',
  GB: 'United Kingdom',
  AE: 'United Arab Emirates',
  SG: 'Singapore',
  FR: 'France',
  US: 'United States',
  IT: 'Italy',
  TH: 'Thailand',
  JP: 'Japan',
  AU: 'Australia',
  NP: 'Nepal',
  MV: 'Maldives',
  MY: 'Malaysia',
  GR: 'Greece',
  ES: 'Spain',
  CH: 'Switzerland',
  CA: 'Canada',
  DE: 'Germany',
  LK: 'Sri Lanka',
  VN: 'Vietnam',
  NL: 'Netherlands',
  TR: 'Türkiye',
  NZ: 'New Zealand',
};
const points: PlaceRow[] = [
  ['Hyderabad', 'IN', 17.385, 78.487],
  ['Bali', 'ID', -8.41, 115.19],
  ['Goa', 'IN', 15.49, 73.82],
  ['Manali', 'IN', 32.24, 77.19],
  ['Paris', 'FR', 48.86, 2.35],
  ['Jaipur', 'IN', 26.91, 75.79],
  ['Kerala', 'IN', 9.93, 76.27],
  ['Bangalore', 'IN', 12.97, 77.59],
  ['Dubai', 'AE', 25.2, 55.27],
  ['London', 'GB', 51.51, -0.13],
  ['Singapore', 'SG', 1.35, 103.82],
  ['Delhi', 'IN', 28.61, 77.21],
  ['Mumbai', 'IN', 19.08, 72.88],
  ['Kolkata', 'IN', 22.57, 88.36],
  ['Chennai', 'IN', 13.08, 80.27],
  ['Pune', 'IN', 18.52, 73.86],
  ['Ahmedabad', 'IN', 23.02, 72.57],
  ['Kochi', 'IN', 9.93, 76.27],
  ['Visakhapatnam', 'IN', 17.69, 83.22],
  ['Vijayawada', 'IN', 16.51, 80.65],
  ['Varanasi', 'IN', 25.32, 82.97],
  ['Srinagar', 'IN', 34.08, 74.8],
  ['Udaipur', 'IN', 24.59, 73.71],
  ['Mysore', 'IN', 12.3, 76.64],
  ['Tirupati', 'IN', 13.63, 79.42],
  ['Agra', 'IN', 27.18, 78.01],
  ['Shimla', 'IN', 31.1, 77.17],
  ['Ooty', 'IN', 11.41, 76.7],
  ['Leh', 'IN', 34.15, 77.58],
  ['Darjeeling', 'IN', 27.04, 88.26],
  ['Munnar', 'IN', 10.09, 77.06],
  ['Pondicherry', 'IN', 11.94, 79.81],
  ['Rishikesh', 'IN', 30.09, 78.27],
  ['Chandigarh', 'IN', 30.73, 76.78],
  ['Lucknow', 'IN', 26.85, 80.95],
  ['New York', 'US', 40.71, -74.01],
  ['Los Angeles', 'US', 34.05, -118.24],
  ['San Francisco', 'US', 37.77, -122.42],
  ['Bangkok', 'TH', 13.76, 100.5],
  ['Phuket', 'TH', 7.88, 98.39],
  ['Tokyo', 'JP', 35.68, 139.69],
  ['Kyoto', 'JP', 35.01, 135.77],
  ['Maldives', 'MV', 4.18, 73.51],
  ['Rome', 'IT', 41.9, 12.5],
  ['Venice', 'IT', 45.44, 12.32],
  ['Kuala Lumpur', 'MY', 3.14, 101.69],
  ['Kathmandu', 'NP', 27.72, 85.32],
  ['Sydney', 'AU', -33.87, 151.21],
  ['Melbourne', 'AU', -37.81, 144.96],
  ['Santorini', 'GR', 36.39, 25.46],
  ['Barcelona', 'ES', 41.39, 2.17],
  ['Zurich', 'CH', 47.38, 8.54],
  ['Toronto', 'CA', 43.65, -79.38],
  ['Berlin', 'DE', 52.52, 13.41],
  ['Colombo', 'LK', 6.93, 79.86],
  ['Hanoi', 'VN', 21.03, 105.85],
  ['Amsterdam', 'NL', 52.37, 4.9],
  ['Istanbul', 'TR', 41.01, 28.98],
  ['Auckland', 'NZ', -36.85, 174.76],
];
export const places: LocationData[] = points.map(([name, countryCode, latitude, longitude]) => {
  const country = countries[countryCode];
  return { name, country, countryCode, latitude, longitude, displayName: name + ', ' + country };
});
export const placeFor = (name: string) => places.find((p) => p.name === name)!;
export const picks = [
  'Bali',
  'Manali',
  'Paris',
  'Jaipur',
  'Goa',
  'Dubai',
  'Kerala',
  'London',
  'Singapore',
  'Bangalore',
  'Hyderabad',
].map((n) => POPULAR_DESTINATIONS.find((d) => d.name === n)!);
export const months = picks[0].monthlyCalendar.map((m) => m.month);
export const distance = (a: LocationData, b: LocationData) =>
  calculateHaversineDistance(a.latitude, a.longitude, b.latitude, b.longitude);

export function styleRates(style: TravelStyle, stay: number, food: number) {
  const factor = style === 'Budget' ? 0.55 : style === 'Luxury' ? 2.2 : 1;
  return {
    travelStyle: style,
    accommodationType:
      style === 'Budget' ? 'Budget Hotel' : style === 'Luxury' ? '5-Star Hotel' : '3-Star Hotel',
    nightlyHotelRate: Math.round(stay * factor),
    foodPreference: style,
    dailyFoodCostPerPerson: Math.round(food * factor),
  } as const;
}

export function route(from: LocationData, to: LocationData, style: TravelStyle = 'Standard') {
  const dest = getOrSynthesizeDestination(to);
  const km = distance(from, to);
  // Local metro passes and scooter rentals belong in daily costs, not the intercity fare.
  const domestic = from.countryCode && from.countryCode === to.countryCode;
  const noTrain = [from.name, to.name].some((n) =>
    ['Manali', 'Munnar', 'Ooty', 'Leh', 'Bali'].includes(n),
  );
  const modes: TransportMode[] = domestic
    ? noTrain
      ? ['Bus', 'Car', 'Flight']
      : ['Train', 'Bus', 'Car', 'Flight']
    : ['Flight'];
  const transportOptions = modes.map(
    (mode) =>
      dest.transportOptions.find((t) => t.mode === mode) ?? {
        mode,
        costPerPerson: 0,
        durationFormatted: '',
        comfortRating: 3,
      },
  );
  return {
    startingLocation: from.name,
    startingLocationData: from,
    destinationData: to,
    distanceKm: km,
    fareOverride: undefined,
    exactRoomRate: false,
    destination: { ...dest, transportOptions },
    transportMode: (domestic && km < 850 ? (noTrain ? 'Bus' : 'Train') : 'Flight') as TransportMode,
    ...styleRates(style, dest.averageHotelCost, dest.averageFoodCost || 1200),
    selectedActivities: [],
    customActivities: [],
  };
}

export function readDefaults(): { style: TravelStyle; travelers: number } {
  try {
    const settings = JSON.parse(localStorage.getItem('tb_defaults') || 'null');
    const prior = settings || JSON.parse(localStorage.getItem('tb_active_user') || 'null');
    const travelers = prior?.travelers ?? prior?.defaultTravelers ?? 2,
      style = prior?.style ?? prior?.defaultTravelStyle ?? 'Standard';
    if (
      Number.isInteger(travelers) &&
      travelers >= 1 &&
      travelers <= 30 &&
      ['Budget', 'Standard', 'Luxury'].includes(style)
    )
      return { travelers, style };
  } catch {}
  return { travelers: 2, style: 'Standard' };
}
export function blankTrip(): TripWizardState {
  const { travelers, style } = readDefaults();
  return {
    ...route(places[0], places[1], style),
    selectedMonth: months[(new Date().getMonth() + 1) % 12],
    days: 5,
    travelers,
    rooms: Math.ceil(travelers / 2),
    transportOneWay: false,
    localTransportMode: 'Taxi',
    dailyLocalTransportCost: 1000,
    shoppingBudget: 0,
    insuranceCost: 0,
    emergencyFund: 0,
    miscellaneousCost: 0,
    maxBudget: 0,
  };
}
