import test from 'node:test';
import assert from 'node:assert/strict';
import { booking, busSearch, railSearch } from '../src/services/booking.ts';
import { calculateTripBudget } from '../src/services/calculationEngine.ts';
import { compareTravelPlans } from '../src/services/scenarios.ts';
import { defaultFare, dates, cheapest, nextMonthDate, updatePlan } from '../src/services/itinerary.ts';
import { admissions, publishedRoom } from '../src/data/listings.ts';
import { trains, railClasses, busFrom } from '../src/data/fares.ts';
import { baseline, rateTable, snapshot } from '../src/services/rates.ts';

const city = (name) => ({ name, countryCode: 'IN', country: 'India' });
const from = city('Hyderabad'),
  to = city('Bangalore');
const plan = {
  startingLocationData: from,
  destinationData: to,
  departureDate: '2031-12-30',
  selectedMonth: 'December',
  destination: {
    monthlyCalendar: [],
    transportOptions: [{ mode: 'Train' }, { mode: 'Bus' }, { mode: 'Flight' }],
  },
  days: 5,
  travelers: 2,
  rooms: 1,
  transportMode: 'Train',
  transportOneWay: false,
  distanceKm: 500,
  ...defaultFare(from, to, 'Train'),
  nightlyHotelRate: 2000,
  dailyFoodCostPerPerson: 0,
  selectedActivities: [],
  customActivities: [],
  dailyLocalTransportCost: 0,
  shoppingBudget: 0,
  insuranceCost: 0,
  emergencyFund: 0,
  miscellaneousCost: 0,
};
test('all published classes, stations, directions and city parameters are usable', () => {
  assert.equal(Object.keys(trains).length, 20);
  assert.equal(Object.values(trains).flat().length, 40);
  for (const [pair, records] of Object.entries(trains)) {
    const quotes = [];
    for (const [id, name, stations, classes] of records) {
      assert.match(id, /^\d{5}$/);
      assert.ok(name);
      assert.match(stations, /^[A-Z0-9]+–[A-Z0-9]+$/);
      for (const [code, value] of Object.entries(classes)) {
        assert.ok(railClasses[code], code);
        assert.ok(value > 0);
        quotes.push(value);
        assert.equal(railSearch(pair, id + ' · ' + code, '2030-01-02').stations, stations);
      }
    }
    assert.equal(cheapest(pair).price, Math.min(...quotes));
  }
  for (const [pair, amount] of Object.entries(busFrom)) {
    assert.ok(amount > 0);
    const u = new URL(busSearch(pair, '2030-09-03'));
    assert.equal(u.hostname, 'www.redbus.in');
    assert.equal(u.searchParams.get('doj'), '03-Sep-2030');
    assert.ok(Number(u.searchParams.get('fromCityId')) && Number(u.searchParams.get('toCityId')));
  }
});
test('only listed Indian service pairs can automatically supply a fare', () => {
  assert.deepEqual(defaultFare(from, to, 'Train'), { fareLabel: '12785 · SL', fareOverride: 400 });
  assert.equal(defaultFare(from, city('Goa'), 'Train').fareOverride, undefined);
  assert.equal(defaultFare({ ...from, countryCode: 'US' }, to, 'Train').fareOverride, undefined);
  assert.equal(defaultFare(from, to, 'Flight').fareOverride, undefined);
  assert.equal(defaultFare(from, to, 'Bus').fareOverride, 408);
});
test('search links preserve the direction, service stations, dates, guests and rooms', () => {
  const { travel, stay } = booking(plan, true);
  assert.match(travel[0].url, /from\/KCG\/to\/SBC\/30-12-2031$/);
  assert.match(travel[1].url, /^https:\/\/t\.confirmtkt\.com\//);
  assert.match(travel[2].url, /from\/SBC\/to\/KCG\/03-01-2032$/);
  for (const link of stay) {
    const params = new URL(link.url).searchParams;
    assert.equal(params.get('checkin'), '2031-12-30');
    assert.equal(params.get('checkout'), '2032-01-03');
    assert.equal(params.get('adults') ?? params.get('group_adults'), '2');
  }
  assert.equal(new URL(stay[1].url).searchParams.get('no_rooms'), '1');
  assert.equal(booking({ ...plan, days: 1 }).stay.length, 0);
  const stale = booking({ ...plan, departureDate: '2000-01-01' });
  assert.ok(stale.stay.every((x) => !x.url.includes('checkin')));
  assert.ok(stale.travel.every((x) => !x.url.includes('2000')));
  assert.equal(nextMonthDate('January', '2031-12-29'), '2032-01-01');
  assert.equal(dates({ ...plan, departureDate: '2032-02-28', days: 2 }).end, '2032-02-29');
});
test('outbound and return services can have different prices and stations', () => {
  const round = updatePlan(plan, { returnTicket: { price: 1565, label: '20704 · CC' } });
  assert.equal(calculateTripBudget(round).transportation, 3930);
  assert.match(booking(round).travel[1].url, /from\/YPR\/to\/KCG\//);
  const one = updatePlan(round, { transportOneWay: true });
  assert.equal(calculateTripBudget(one).transportation, 800);
  assert.equal(one.returnTicket, undefined);
  const bus = updatePlan(round, { transportMode: 'Bus' });
  assert.equal(bus.returnTicket, undefined);
  assert.equal(calculateTripBudget(bus).transportation, 1632);
});
test('group prices include the whole reservation, with paise, and expire on relevant edits', () => {
  const quoted = updatePlan(plan, { travelTotal: 1234.56, stayTotal: 9876.45 });
  assert.equal(calculateTripBudget(quoted).total, 11111.01);
  assert.equal(compareTravelPlans(quoted).optimization.totalSavings, 0);
  for (const edit of [
    { departureDate: '2032-02-10' },
    { days: 4 },
    { travelers: 3 },
    { selectedMonth: 'March' },
  ]) {
    const changed = updatePlan(quoted, edit);
    assert.equal(changed.travelTotal, undefined);
    assert.equal(changed.stayTotal, undefined);
  }
  const room = updatePlan(quoted, { rooms: 2 });
  assert.equal(room.travelTotal, 1234.56);
  assert.equal(room.stayTotal, undefined);
  const changed = updatePlan(quoted, { transportMode: 'Flight' });
  assert.equal(changed.travelTotal, undefined);
  assert.equal(changed.stayTotal, 9876.45);
  assert.equal(changed.fareLabel, undefined);
  assert.equal(calculateTripBudget({ ...quoted, days: 1 }).accommodation, 0);
  assert.equal(
    updatePlan({ ...plan, hotelLabel: 'Hotel Royal Inn', stayTotal: 9996 }, { stayTotal: 11500 })
      .hotelLabel,
    undefined,
  );
});
test('hotel eligibility uses the actual nights including a cross-season boundary', () => {
  assert.equal(publishedRoom(plan).total, 9996);
  assert.equal(publishedRoom({ ...plan, travelers: 3, rooms: 2 }).total, (2499 + 1999) * 4);
  assert.equal(publishedRoom({ ...plan, travelers: 3 }), undefined);
  const goa = { ...plan, destinationData: city('Goa'), departureDate: '2027-06-12' };
  assert.equal(publishedRoom(goa).total, 11000);
  assert.equal(publishedRoom({ ...goa, days: 6 }), undefined);
  assert.equal(publishedRoom({ ...goa, departureDate: '2026-12-31' }), undefined);
  assert.equal(admissions(city('Bangalore'))[0].price, 120);
});
test('the lower cost suggestion and the applied price agree on routes with published fares', () => {
  const air = updatePlan(plan, { transportMode: 'Flight' });
  const { optimization } = compareTravelPlans(air);
  const changed = updatePlan(air, optimization.changes);
  assert.equal(changed.fareOverride, 400);
  assert.equal(calculateTripBudget(changed).total, optimization.optimizedTotal);
});
test('FX conversion only accepts complete, positive, dated INR rates', () => {
  const rows = Object.entries(baseline)
    .filter(([k]) => k !== 'INR')
    .map(([quote, rate]) => ({ base: 'INR', date: '2030-03-04', quote, rate }));
  assert.equal(rateTable(rows, '2030-03-04').fallback, false);
  for (const invalid of [
    rows.slice(1),
    null,
    [{ ...rows[0], rate: 0 }, ...rows.slice(1)],
    [{ ...rows[0], date: '2031-04-04' }, ...rows.slice(1)],
  ]) {
    assert.equal(rateTable(invalid, '2030-03-04'), snapshot);
  }
});
