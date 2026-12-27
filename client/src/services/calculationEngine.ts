import type {
  TripWizardState,
  ExpenseBreakdown,
  Destination,
  LocationData,
  TransportMode,
} from '../types';

const money = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return 0;
  if (lat1 === lat2 && lon1 === lon2) return 0;

  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getSeasonalFactor(destination: Destination | null, month: string) {
  if (!destination || destination.isCustomLocation)
    return { accommodationMultiplier: 1.0, seasonType: 'Standard' };

  const m = destination.monthlyCalendar.find(
    (item) =>
      item.month.toLowerCase() === month.toLowerCase() ||
      item.short.toLowerCase() === month.toLowerCase(),
  );

  if (!m) return { accommodationMultiplier: 1.0, seasonType: 'Standard' };

  if (m.crowdLevel === 'Peak') {
    return { accommodationMultiplier: 1.3, seasonType: 'Peak' };
  } else if (m.crowdLevel === 'Low') {
    return { accommodationMultiplier: 0.85, seasonType: 'Off-Peak' };
  }
  return { accommodationMultiplier: 1.05, seasonType: 'Shoulder' };
}

export function getTransportCostForMode(mode: TransportMode, state: TripWizardState) {
  const dest = state.destination;

  let distanceKm = state.distanceKm || 0;
  if (!distanceKm && state.startingLocationData && state.destinationData) {
    distanceKm = calculateHaversineDistance(
      state.startingLocationData.latitude,
      state.startingLocationData.longitude,
      state.destinationData.latitude,
      state.destinationData.longitude,
    );
  }

  let baseOneWayPerPerson = 2500;
  if (distanceKm > 0) {
    if (mode === 'Flight') {
      baseOneWayPerPerson = Math.max(3500, Math.round(distanceKm * 4.5));
    } else if (mode === 'Train') {
      baseOneWayPerPerson = Math.max(800, Math.round(distanceKm * 1.6));
    } else if (mode === 'Bus') {
      baseOneWayPerPerson = Math.max(500, Math.round(distanceKm * 1.1));
    } else if (mode === 'Car') {
      baseOneWayPerPerson = Math.max(1200, Math.round(distanceKm * 2.2));
    } else {
      baseOneWayPerPerson = Math.max(600, Math.round(distanceKm * 0.9));
    }
  } else if (dest) {
    const matchedOpt = dest.transportOptions.find((o) => o.mode === mode);
    if (matchedOpt) {
      baseOneWayPerPerson = matchedOpt.costPerPerson;
    }
  }

  if (mode === state.transportMode && state.fareOverride != null)
    baseOneWayPerPerson = state.fareOverride;
  const journeyMultiplier = state.transportOneWay ? 1.0 : 2.0;
  const back = mode === state.transportMode ? state.returnTicket?.price : undefined;
  const perPersonTotal = money(
    baseOneWayPerPerson + (state.transportOneWay ? 0 : (back ?? baseOneWayPerPerson)),
  );
  const totalAllTravelers = money(perPersonTotal * Math.max(1, state.travelers));

  return {
    baseOneWayPerPerson,
    journeyMultiplier,
    perPersonTotal,
    totalAllTravelers,
  };
}

export function calculateTripBudget(state: TripWizardState): ExpenseBreakdown {
  const dest = state.destination;

  const transportInfo = getTransportCostForMode(state.transportMode, state);
  const transportation = state.travelTotal ?? transportInfo.totalAllTravelers;

  const seasonal = getSeasonalFactor(dest, state.selectedMonth);
  const nights = Math.max(0, state.days - 1);
  const accommodation =
    nights === 0
      ? 0
      : (state.stayTotal ??
        nights *
          state.rooms *
          (state.exactRoomRate
            ? state.nightlyHotelRate
            : Math.round(state.nightlyHotelRate * seasonal.accommodationMultiplier)));

  const food = state.days * state.travelers * state.dailyFoodCostPerPerson;

  const selectedActCost = state.selectedActivities.reduce((acc, act) => acc + act.cost, 0);
  const customActCost = state.customActivities.reduce((acc, act) => acc + act.cost, 0);
  const activities = (selectedActCost + customActCost) * state.travelers;

  const localTransport = state.days * state.dailyLocalTransportCost;

  const shopping = state.shoppingBudget;
  const insurance = state.insuranceCost * state.travelers;
  const emergency = state.emergencyFund;
  const miscellaneous = state.miscellaneousCost;

  const total = money(
    transportation +
      accommodation +
      food +
      activities +
      localTransport +
      shopping +
      insurance +
      emergency +
      miscellaneous,
  );

  const costPerPerson = money(total / Math.max(1, state.travelers));
  const dailyAverage = money(total / Math.max(1, state.days));

  return {
    transportation: money(transportation),
    accommodation: money(accommodation),
    food: money(food),
    activities: money(activities),
    localTransport: money(localTransport),
    shopping: money(shopping),
    insurance: money(insurance),
    emergency: money(emergency),
    miscellaneous: money(miscellaneous),
    total,
    costPerPerson,
    dailyAverage,
  };
}
