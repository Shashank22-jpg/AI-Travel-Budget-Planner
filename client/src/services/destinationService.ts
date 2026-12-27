import { LocationData, Destination, MonthData, Activity, TransportOption } from '../types';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';

export function findMatchingLocalDestination(location: LocationData): Destination | null {
  const query = location.name.toLowerCase();

  const match = POPULAR_DESTINATIONS.find((d) => {
    const dName = d.name.toLowerCase();
    const dCountry = d.country.toLowerCase();
    return (
      query === dName &&
      (!location.country ||
        location.country.toLowerCase() === dCountry ||
        (location.countryCode === 'AE' && dName === 'dubai'))
    );
  });

  if (match) {
    return {
      ...match,
      city: location.city || match.name,
      state: location.state,
      country: location.country || match.country,
      countryCode: location.countryCode,
      latitude: location.latitude,
      longitude: location.longitude,
      displayName: location.displayName,
      flag: location.flag,
    };
  }

  return null;
}

export function synthesizeDestinationFromLocation(location: LocationData): Destination {
  const localMatch = findMatchingLocalDestination(location);
  if (localMatch) return localMatch;

  const countryLower = (location.country || '').toLowerCase();
  const countryCode = (location.countryCode || '').toUpperCase();

  const highCostCountries = [
    'FR',
    'US',
    'GB',
    'CH',
    'JP',
    'AU',
    'SG',
    'IT',
    'DE',
    'IS',
    'NL',
    'SE',
    'NO',
    'CA',
  ];
  const midCostCountries = ['AE', 'ES', 'GR', 'TH', 'TR', 'MY', 'BR', 'MX', 'ZA', 'EG', 'NP'];

  let costTier: 'High' | 'Mid' | 'Budget' = 'Budget';
  if (
    highCostCountries.includes(countryCode) ||
    countryLower.includes('france') ||
    countryLower.includes('united states') ||
    countryLower.includes('switzerland') ||
    countryLower.includes('japan')
  ) {
    costTier = 'High';
  } else if (
    midCostCountries.includes(countryCode) ||
    countryLower.includes('uae') ||
    countryLower.includes('greece') ||
    countryLower.includes('turkey') ||
    countryLower.includes('thailand')
  ) {
    costTier = 'Mid';
  }

  let baseDailyCost = 4500;
  let baseHotelCost = 2800;
  let baseFoodCost = 1200;

  if (costTier === 'High') {
    baseDailyCost = 13500;
    baseHotelCost = 8500;
    baseFoodCost = 3500;
  } else if (costTier === 'Mid') {
    baseDailyCost = 8200;
    baseHotelCost = 5200;
    baseFoodCost = 2200;
  }

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const monthShorts = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const isNorthern = location.latitude > 15;
  const isSouthern = location.latitude < -15;

  const monthlyCalendar: MonthData[] = months.map((month, idx) => {
    let score = 7;
    let crowd: 'Low' | 'Moderate' | 'High' | 'Peak' | 'Medium' = 'Moderate';
    let costMult = 1.0;
    let weatherNote = 'Pleasant weather for travel';

    if (isNorthern) {
      if (idx >= 4 && idx <= 8) {
        // May to Sep
        score = idx === 6 || idx === 7 ? 9 : 8;
        crowd = idx === 6 || idx === 7 ? 'Peak' : 'High';
        costMult = idx === 6 || idx === 7 ? 1.3 : 1.15;
        weatherNote = 'Warm sunny weather, clear skies';
      } else if (idx === 11 || idx === 0 || idx === 1) {
        // Dec to Feb
        score = 6;
        crowd = 'Low';
        costMult = 0.85;
        weatherNote = 'Cooler winter temperatures, low crowds';
      }
    } else if (isSouthern) {
      if (idx === 11 || idx === 0 || idx === 1) {
        // Dec to Feb
        score = 9;
        crowd = 'Peak';
        costMult = 1.3;
        weatherNote = 'Sunny summer climate';
      } else if (idx >= 5 && idx <= 7) {
        // Jun to Aug
        score = 6;
        crowd = 'Low';
        costMult = 0.85;
        weatherNote = 'Mild winter season';
      }
    }

    return {
      month,
      short: monthShorts[idx],
      overallScore: score,
      weatherScore: Math.min(10, score + 1),
      costScore: Math.round((2 - costMult) * 5),
      crowdScore: crowd === 'Low' ? 9 : crowd === 'Peak' ? 5 : 7,
      crowdLevel: crowd,
      weatherDesc: weatherNote,
      costMultiplier: costMult,
      weatherNote,
    };
  });

  const destName = location.name || 'Destination';
  const countryName = location.country || 'Global';

  const defaultActivities: Activity[] = [
    {
      id: `act-${destName.toLowerCase()}-1`,
      name: `${destName} City Highlights & Landmark Tour`,
      cost: Math.round(baseDailyCost * 0.25),
      duration: '3 Hours',
      category: 'Sightseeing',
    },
    {
      id: `act-${destName.toLowerCase()}-2`,
      name: `Cultural Heritage & Museum Pass`,
      cost: Math.round(baseDailyCost * 0.2),
      duration: '4 Hours',
      category: 'Museums',
    },
    {
      id: `act-${destName.toLowerCase()}-3`,
      name: `Local Food & Gastronomy Walk`,
      cost: Math.round(baseDailyCost * 0.18),
      duration: '2.5 Hours',
      category: 'Local Tours',
    },
    {
      id: `act-${destName.toLowerCase()}-4`,
      name: `${destName} Nature & Scenic Exploration`,
      cost: Math.round(baseDailyCost * 0.22),
      duration: 'Full Day',
      category: 'Adventure',
    },
  ];

  const transportOptions: TransportOption[] = [
    {
      mode: 'Flight',
      costPerPerson: Math.round(baseDailyCost * 1.8),
      durationFormatted: '3h 30m flight',
      comfortRating: 5,
      isBestValue: costTier === 'High',
    },
    {
      mode: 'Train',
      costPerPerson: Math.round(baseDailyCost * 0.9),
      durationFormatted: '6h express train',
      comfortRating: 4,
      isCheapest: costTier !== 'High',
    },
    {
      mode: 'Bus',
      costPerPerson: Math.round(baseDailyCost * 0.5),
      durationFormatted: '8h luxury coach',
      comfortRating: 3,
      isCheapest: true,
    },
    {
      mode: 'Car',
      costPerPerson: Math.round(baseDailyCost * 1.2),
      durationFormatted: '5h self-drive',
      comfortRating: 4,
    },
  ];

  return {
    id: `custom-${destName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    name: destName,
    country: countryName,
    city: location.city || destName,
    state: location.state,
    countryCode: location.countryCode,
    latitude: location.latitude,
    longitude: location.longitude,
    displayName: location.displayName,
    flag: location.flag,
    isCustomLocation: true,
    type: location.countryCode === 'IN' ? 'Domestic' : 'International',
    category: 'Global Travel Destination',
    description: `Explore ${destName}, ${countryName} using regional cost estimates.`,
    image: '/globe.webp',
    peakSeason: isNorthern ? 'May - September' : 'December - February',
    offSeason: isNorthern ? 'November - February' : 'June - August',
    recommendedPeriods: isNorthern ? 'May, Sep, Oct' : 'Nov, Dec, Mar',
    averageDailyCost: baseDailyCost,
    averageHotelCost: baseHotelCost,
    averageFoodCost: baseFoodCost,
    activities: defaultActivities,
    transportOptions,
    monthlyCalendar,
  };
}

export function getOrSynthesizeDestination(locationData: LocationData): Destination {
  return synthesizeDestinationFromLocation(locationData);
}
