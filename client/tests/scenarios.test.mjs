import test from 'node:test';
import assert from 'node:assert/strict';
import { compareTravelPlans } from '../src/services/scenarios.ts';
import { calculateTripBudget, calculateHaversineDistance } from '../src/services/calculationEngine.ts';

const trip = {
  days: 5,
  travelers: 2,
  rooms: 1,
  selectedMonth: 'May',
  destination: {
    monthlyCalendar: [],
    transportOptions: [
      { mode: 'Train', costPerPerson: 500 },
      { mode: 'Flight', costPerPerson: 4000 },
    ],
  },
  transportMode: 'Flight',
  nightlyHotelRate: 3600,
  dailyFoodCostPerPerson: 500,
  selectedActivities: [],
  customActivities: [],
  dailyLocalTransportCost: 100,
  shoppingBudget: 200,
  insuranceCost: 100,
  emergencyFund: 1000,
  miscellaneousCost: 0,
};

test('applying the offer reproduces the estimate and never repeats a discount', () => {
  const { optimization } = compareTravelPlans(trip);
  const revised = { ...trip, ...optimization.changes };
  assert.equal(optimization.totalSavings, 21200);
  assert.equal(calculateTripBudget(revised).total, optimization.optimizedTotal);
  assert.equal(compareTravelPlans(revised).optimization.totalSavings, 0);
});

test('day trip has zero lodging cost and preserves a cheaper transport choice', () => {
  const day = { ...trip, days: 1, transportMode: 'Train' };
  assert.equal(calculateTripBudget(day).accommodation, 0);
  assert.deepEqual(compareTravelPlans(day).optimization.changes, {});
});

test('zero latitude and longitude are valid', () => {
  assert.equal(calculateHaversineDistance(0, 0, 0, 1), 111);
});
test('quoted room and flight rates are used exactly, including on a peak date', () => {
  const quoted = {
    ...trip,
    days: 3,
    transportOneWay: true,
    rooms: 2,
    nightlyHotelRate: 799,
    exactRoomRate: true,
    fareOverride: 3000,
    destination: {
      ...trip.destination,
      monthlyCalendar: [{ month: 'May', short: 'May', crowdLevel: 'Peak' }],
    },
  };
  const costs = calculateTripBudget(quoted);
  assert.equal(costs.transportation, 6000);
  assert.equal(costs.accommodation, 3196);
  const { optimization } = compareTravelPlans(quoted);
  assert.equal(calculateTripBudget({ ...quoted, ...optimization.changes }).transportation, 1000);
});

test('custom city estimates do not use invented peak dates', () => {
  const custom = {
    ...trip,
    destination: {
      ...trip.destination,
      isCustomLocation: true,
      monthlyCalendar: [{ month: 'May', crowdLevel: 'Peak' }],
    },
  };
  assert.equal(calculateTripBudget(custom).accommodation, 14400);
});

test('a free one-way journey is preserved in comparisons', () => {
  const state = { ...trip, fareOverride: 0, transportOneWay: true };
  assert.equal(calculateTripBudget(state).transportation, 0);
  assert.equal(compareTravelPlans(state).optimization.changes.transportMode, undefined);
});
