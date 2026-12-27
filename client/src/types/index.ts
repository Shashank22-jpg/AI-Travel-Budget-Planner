export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'JPY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateAgainstINR: number;
  flag: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  currency?: CurrencyCode;
  defaultTravelStyle?: TravelStyle;
  defaultTravelers?: number;
  notifications?: boolean;
}

export interface LocationData {
  name: string;
  city?: string;
  state?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  displayName: string;
  flag?: string;
  type?: string;
}

export type TransportMode = 'Flight' | 'Train' | 'Bus' | 'Car' | 'Bike' | 'Metro';
export type AccommodationType =
  | 'Hostel'
  | 'Budget Hotel'
  | '3-Star Hotel'
  | '4-Star Hotel'
  | '5-Star Hotel'
  | 'Resort'
  | 'Airbnb'
  | 'Homestay'
  | 'Heritage Haveli'
  | 'Private Villa';
export type AccommodationOption = AccommodationType;
export type FoodPreference = 'Budget' | 'Standard' | 'Luxury';
export type TravelStyle = 'Budget' | 'Standard' | 'Luxury';

export type ActivityCategory =
  | 'Sightseeing'
  | 'Adventure'
  | 'Museums'
  | 'Theme Parks'
  | 'Local Tours'
  | 'Beaches'
  | 'Trekking'
  | 'Shopping'
  | 'Entertainment'
  | 'Heritage';

export interface Activity {
  reference?: string;
  rateDate?: string;
  id: string;
  name: string;
  cost: number;
  duration: string;
  category: ActivityCategory;
}

export interface TransportOption {
  mode: TransportMode;
  costPerPerson: number;
  durationFormatted: string;
  durationMinutes?: number;
  comfortRating: number;
  icon?: string;
  description?: string;
  isCheapest?: boolean;
  isFastest?: boolean;
  isBestValue?: boolean;
}

export interface MonthData {
  month: string;
  short: string;
  overallScore: number;
  weatherScore: number;
  costScore: number;
  crowdScore: number;
  activityScore?: number;
  crowdLevel: 'Low' | 'Moderate' | 'High' | 'Peak' | 'Medium';
  weatherSummary?: string;
  weatherDesc?: string;
  costLevel?: string;
  suitability?: string;
  costMultiplier?: number;
  weatherNote?: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  city?: string;
  state?: string;
  countryCode?: string;
  latitude?: number;
  longitude?: number;
  displayName?: string;
  flag?: string;
  isCustomLocation?: boolean;
  type?: 'Domestic' | 'International';
  category?: string;
  description: string;
  image: string;
  peakSeason: string;
  offSeason: string;
  shoulderSeason?: string;
  recommendedPeriods: string;
  bestSeasons?: string | string[];
  bestMonths?: string | string[];
  averageDailyCost: number;
  averageHotelCost: number;
  averageFoodCost?: number;
  weatherSummary?: string;
  crowdSummary?: string;
  accommodationOptions?: any[];
  attractions?: any[];
  activities: Activity[];
  transportOptions: TransportOption[];
  monthlyCalendar: MonthData[];
}

export interface TripWizardState {
  startingLocation: string;
  startingLocationData?: LocationData | null;
  destination: Destination | null;
  destinationData?: LocationData | null;
  distanceKm?: number;
  selectedMonth: string;
  departureDate?: string;
  fareLabel?: string;
  returnTicket?: { label: string; price: number };
  hotelLabel?: string;
  travelTotal?: number;
  stayTotal?: number;
  days: number;
  travelers: number;
  rooms: number;
  transportMode: TransportMode;
  transportOneWay: boolean;
  fareOverride?: number;
  exactRoomRate?: boolean;
  accommodationType: AccommodationType;
  nightlyHotelRate: number;
  foodPreference: FoodPreference;
  dailyFoodCostPerPerson: number;
  selectedActivities: Activity[];
  customActivities: Activity[];
  localTransportMode: string;
  dailyLocalTransportCost: number;
  shoppingBudget: number;
  insuranceCost: number;
  emergencyFund: number;
  miscellaneousCost: number;
  travelStyle: TravelStyle;
  maxBudget: number;
}

export interface ExpenseBreakdown {
  transportation: number;
  accommodation: number;
  food: number;
  activities: number;
  localTransport: number;
  shopping: number;
  insurance: number;
  emergency: number;
  miscellaneous: number;
  total: number;
  costPerPerson: number;
  dailyAverage: number;
}

export interface SavedTrip {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  destinationImage: string;
  startingLocation: string;
  startingLocationData?: LocationData | null;
  destinationData?: LocationData | null;
  distanceKm?: number;
  startDate: string;
  travelers: number;
  days: number;
  breakdown: ExpenseBreakdown;
  travelStyle: TravelStyle;
  createdAt: string;
  plan?: TripWizardState;
}
