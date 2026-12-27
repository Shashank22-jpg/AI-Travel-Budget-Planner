import { updatePlan } from './itinerary.ts';
import type { TripWizardState } from '../types';
import { calculateTripBudget } from './calculationEngine.ts';

export function compareTravelPlans(state: TripWizardState) {
  const current = calculateTripBudget(state);
  const changes: Partial<TripWizardState> = {};
  const suggestions = [];
  let lowest = current.transportation;
  for (const { mode } of state.destination?.transportOptions ?? []) {
    if (state.travelTotal != null || state.fareLabel || mode === state.transportMode) continue;
    const alternate = updatePlan(state, { transportMode: mode, fareOverride: undefined });
    const fare = calculateTripBudget(alternate).transportation;
    if (fare < lowest) {
      lowest = fare;
      changes.transportMode = mode;
      changes.fareOverride = alternate.fareOverride;
      changes.fareLabel = alternate.fareLabel;
    }
  }
  if (changes.transportMode) {
    suggestions.push({
      category: 'Transport',
      title: state.transportMode + ' → ' + changes.transportMode,
      description:
        'Uses the same group size and journey type. Check the route and timetable before booking.',
      potentialSavings: current.transportation - lowest,
    });
  }
  const stay = {
    accommodationType: 'Budget Hotel',
    nightlyHotelRate: Math.round((state.destination?.averageHotelCost || 3273) * 0.55),
    exactRoomRate: false,
  } as const;
  const roomCost = calculateTripBudget({ ...state, ...stay }).accommodation;
  if (state.stayTotal == null && !state.hotelLabel && roomCost < current.accommodation) {
    Object.assign(changes, stay);
    suggestions.push({
      category: 'Stay',
      title: 'Budget hotel',
      description:
        'Uses the planner’s budget room rate before seasonal adjustments. Room count stays the same.',
      potentialSavings: current.accommodation - roomCost,
    });
  }
  const cheaper = { ...state, ...changes };
  const upgrade: TripWizardState = {
    ...state,
    accommodationType: '5-Star Hotel',
    nightlyHotelRate: Math.round((state.destination?.averageHotelCost || 5000) * 2.2),
    exactRoomRate: false,
  };
  function describe(title: string, trip: TripWizardState, description: string) {
    return {
      title,
      totalCost: calculateTripBudget(trip).total,
      description,
      transport: trip.transportMode,
      stay: trip.accommodationType,
      dining: trip.foodPreference,
    };
  }
  const budget = describe(
    'Lower cost',
    cheaper,
    'Cheapest listed transport and a budget hotel if cheaper.',
  );
  const totalSavings = current.total - budget.totalCost;
  return {
    budget,
    standard: describe('Your plan', state, 'Your selected settings.'),
    luxury: describe(
      'Five-star stay',
      upgrade,
      'Local five-star estimate per room before seasonal adjustments. All other costs stay the same.',
    ),
    optimization: { changes, suggestions, totalSavings, optimizedTotal: budget.totalCost },
  };
}
