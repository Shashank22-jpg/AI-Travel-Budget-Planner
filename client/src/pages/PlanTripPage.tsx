import { BookingDesk } from '../components/common/BookingDesk';
import { dates, prettyDate } from '../services/itinerary';
import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Plane,
  Utensils,
  BedDouble,
  Ticket,
  Car,
  Wallet,
  Plus,
  X,
  RotateCcw,
} from 'lucide-react';
import { TripForm, Counter } from '../components/common/TripForm';
import { useTrip } from '../context/TripContext';
import { CURRENCIES, useCurrency } from '../context/CurrencyContext';
import {
  calculateTripBudget,
  getSeasonalFactor,
  getTransportCostForMode,
} from '../services/calculationEngine';
import { compareTravelPlans } from '../services/scenarios';
import { styleRates } from '../services/places';
import { SeasonPicker } from '../components/common/SeasonPicker';
import { RunningTotal } from '../components/common/RunningTotal';
import { TripResultsPage } from './TripResultsPage';
import type { Activity, TravelStyle, TripWizardState, AccommodationType } from '../types';

function Money({ label, value, change }: { label: string; value: number; change: (v: number) => void }) {
  const { currency, rates } = useCurrency();
  const rate = rates.values[currency];
  const [editing, setEditing] = useState<string>();
  const shown = Math.round(value * rate * 100) / 100;
  return (
    <label className="money">
      <span>{label}</span>
      <span>
        {CURRENCIES[currency].symbol}
        <input
          key={currency}
          aria-label={label}
          type="text"
          inputMode="decimal"
          maxLength={11}
          value={editing ?? shown}
          onFocus={(e) => e.target.select()}
          onBlur={() => setEditing(undefined)}
          onChange={(e) => {
            const n = e.target.value;
            if (!/^\d{0,8}(\.\d{0,2})?$/.test(n)) return;
            setEditing(n);
            change(Math.round(((Number(n) || 0) / rate) * 100) / 100);
          }}
        />
      </span>
    </label>
  );
}
function Section({
  Icon,
  label,
  total,
  children,
}: {
  Icon: typeof Plane;
  label: string;
  total: number;
  children: ReactNode;
}) {
  const { format } = useCurrency();
  return (
    <details className="expense">
      <summary>
        <Icon />
        <strong>{label}</strong>
        <span>{format(total)}</span>
        <ChevronDown size={17} />
      </summary>
      <div className="expense-body">{children}</div>
    </details>
  );
}
function Options<T extends string>({
  label,
  value,
  choices,
  change,
}: {
  label: string;
  value: T;
  choices: T[];
  change: (v: T) => void;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {choices.map((opt) => (
        <button key={opt} aria-pressed={value === opt} onClick={() => change(opt)}>
          {opt}
        </button>
      ))}
    </div>
  );
}

function Activities() {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const { format } = useCurrency();
  const [name, rename] = useState('');
  const [cost, price] = useState(0);
  return (
    <>
      {s.selectedActivities
        .filter((a) => !a.reference)
        .map((a) => (
          <div className="check" key={a.id}>
            <button
              onClick={() =>
                set({ selectedActivities: s.selectedActivities.filter((v) => v.id !== a.id) })
              }
              aria-label={'Remove ' + a.name}
            >
              <X size={16} />
            </button>
            {a.name} (previous plan)<strong>{format(a.cost)}</strong>
          </div>
        ))}
      <p className="note">Add your own activity price per person.</p>
      {s.customActivities.map((a) => (
        <div className="check" key={a.id}>
          <button
            aria-label={'Remove ' + a.name}
            onClick={() => set({ customActivities: s.customActivities.filter((v) => v.id !== a.id) })}
          >
            <X size={16} />
          </button>
          {a.name}
          <strong>{format(a.cost)}</strong>
        </div>
      ))}
      <form
        className="custom-activity"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          set({
            customActivities: [
              ...s.customActivities,
              { id: 'a' + Date.now(), name: name.trim(), cost, duration: '', category: 'Sightseeing' },
            ],
          });
          rename('');
          price(0);
        }}
      >
        <input
          aria-label="Activity name"
          required
          placeholder="Add an activity"
          maxLength={70}
          value={name}
          onChange={(e) => rename(e.target.value)}
        />
        <Money label="Cost" value={cost} change={price} />
        <button className="icon-btn" disabled={!name.trim()} aria-label="Add activity">
          <Plus size={18} />
        </button>
      </form>
    </>
  );
}
const rooms: Record<AccommodationType, number> = {
  Hostel: 0.34,
  'Budget Hotel': 0.55,
  '3-Star Hotel': 1,
  '4-Star Hotel': 1.55,
  '5-Star Hotel': 2.2,
  Resort: 2.45,
  Airbnb: 0.9,
  Homestay: 0.6,
  'Heritage Haveli': 1.8,
  'Private Villa': 3,
};
export function PlanTripPage() {
  const { wizardState: s, updateWizardState: set, resetWizardState } = useTrip();
  const { format } = useCurrency();
  const d = s.destination!;
  const b = calculateTripBudget(s);
  const { start, end } = dates(s);
  const season = getSeasonalFactor(d, s.selectedMonth);
  const { optimization, luxury } = compareTravelPlans(s);
  const [previous, undo] = useState<TripWizardState>();
  const fare = getTransportCostForMode(s.transportMode, s).baseOneWayPerPerson;
  const stayBase = d.averageHotelCost,
    mealBase = d.averageFoodCost || 1200;
  const extras = b.shopping + b.insurance + b.emergency + b.miscellaneous;
  return (
    <div className="wrap inner budget">
      <div className="row">
        <a className="text-link" href="#/home">
          <ArrowLeft size={17} /> Trip planner
        </a>
        <button
          className="text-link"
          onClick={() => {
            if (confirm('Reset this draft? Saved trips will stay in My trips.')) {
              resetWizardState();
              location.hash = '/home';
            }
          }}
        >
          <RotateCcw size={15} /> Start over
        </button>
      </div>
      <h1>
        {s.days} {s.days === 1 ? 'day' : 'days'} in {d.name}
      </h1>
      <p>
        {s.startingLocation} to {d.name} · {s.distanceKm?.toLocaleString()} km direct ·{' '}
        {prettyDate(start, s.days === 1)}
        {s.days > 1 ? ' – ' + prettyDate(end, true) : ''} · {s.travelers}&nbsp;
        {s.travelers === 1 ? 'traveler' : 'travelers'}
      </p>
      <div className="budget-layout">
        <div className="controls">
          <TripForm compact />
          <BookingDesk
            editTravel={
              <>
                {' '}
                <Money
                  label="One-way fare per person"
                  value={fare}
                  change={(fareOverride) => set({ fareOverride })}
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={!s.transportOneWay}
                    onChange={() => set({ transportOneWay: !s.transportOneWay })}
                  />{' '}
                  Include the return journey
                </label>
                {s.fareLabel ? (
                  <p className="note">
                    {s.fareLabel} ·{' '}
                    {s.transportOneWay
                      ? 'One way'
                      : s.returnTicket
                        ? 'Return on ' + s.returnTicket.label
                        : 'Return estimated at the same rate'}
                  </p>
                ) : s.fareOverride != null ? (
                  <button className="text-link" onClick={() => set({ fareOverride: undefined })}>
                    Use distance estimate
                  </button>
                ) : (
                  <p className="note">Estimated from distance. Enter a quoted fare if you have one.</p>
                )}
              </>
            }
            editStay={
              <>
                {' '}
                <Counter label="Rooms" n={s.rooms} max={s.travelers} change={(n) => set({ rooms: n })} />
                <select
                  className="stay-select"
                  aria-label="Room type"
                  value={s.accommodationType}
                  onChange={(e) => {
                    const accommodationType = e.target.value as AccommodationType;
                    set({
                      accommodationType,
                      nightlyHotelRate: Math.round(stayBase * rooms[accommodationType]),
                      exactRoomRate: false,
                    });
                  }}
                >
                  {Object.keys(rooms).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <Money
                  label="Nightly price per room"
                  value={
                    s.exactRoomRate
                      ? s.nightlyHotelRate
                      : Math.round(s.nightlyHotelRate * season.accommodationMultiplier)
                  }
                  change={(nightlyHotelRate) => set({ nightlyHotelRate, exactRoomRate: true })}
                />
                {s.exactRoomRate ? (
                  <button
                    className="text-link"
                    onClick={() =>
                      set({
                        nightlyHotelRate: Math.round(stayBase * rooms[s.accommodationType]),
                        exactRoomRate: false,
                      })
                    }
                  >
                    Use seasonal rate
                  </button>
                ) : d.isCustomLocation ? (
                  <p className="note">Regional estimate. Enter a current rate for your dates.</p>
                ) : (
                  <p className="note">
                    {s.selectedMonth} room prices include a{' '}
                    {Math.round(Math.abs(1 - season.accommodationMultiplier) * 100)}% seasonal{' '}
                    {season.accommodationMultiplier < 1 ? 'discount' : 'increase'}.
                  </p>
                )}
              </>
            }
            activities={<Activities key={d.id} />}
          />
          <div className="panel">
            <div className="row style">
              <h2>Travel style</h2>
              <Options<TravelStyle>
                label="Travel style"
                value={s.travelStyle}
                choices={['Budget', 'Standard', 'Luxury']}
                change={(style) =>
                  s.stayTotal != null
                    ? set({
                        travelStyle: style,
                        foodPreference: style,
                        dailyFoodCostPerPerson: styleRates(style, stayBase, mealBase)
                          .dailyFoodCostPerPerson,
                      })
                    : set({ ...styleRates(style, stayBase, mealBase), exactRoomRate: false })
                }
              />
            </div>
            <p className="note">
              {s.stayTotal != null
                ? 'Changing style keeps the stay total and resets meal prices.'
                : 'Changing style resets hotel and meal prices.'}
            </p>
            <Money
              label="Group budget (optional)"
              value={s.maxBudget}
              change={(maxBudget) => set({ maxBudget })}
            />
          </div>
          <h2>Daily costs and extras</h2>
          <div className="expenses">
            <Section Icon={Utensils} label="Food" total={b.food}>
              <Options<TravelStyle>
                label="Dining"
                value={s.foodPreference}
                choices={['Budget', 'Standard', 'Luxury']}
                change={(foodPreference) =>
                  set({
                    foodPreference,
                    dailyFoodCostPerPerson: styleRates(foodPreference, stayBase, mealBase)
                      .dailyFoodCostPerPerson,
                  })
                }
              />
              <Money
                label="Per person per day"
                value={s.dailyFoodCostPerPerson}
                change={(dailyFoodCostPerPerson) => set({ dailyFoodCostPerPerson })}
              />
            </Section>
            <Section Icon={Car} label="Local transport" total={b.localTransport}>
              <Options
                label="Local transport"
                value={s.localTransportMode}
                choices={['Walk', 'Transit', 'Bike', 'Taxi']}
                change={(localTransportMode) =>
                  set({
                    localTransportMode,
                    dailyLocalTransportCost: (
                      {
                        Walk: 0,
                        Transit: 180 * s.travelers,
                        Bike: 480 * s.travelers,
                        Taxi: 1000,
                      } as Record<string, number>
                    )[localTransportMode],
                  })
                }
              />
              <Money
                label="Group cost per day"
                value={s.dailyLocalTransportCost}
                change={(dailyLocalTransportCost) => set({ dailyLocalTransportCost })}
              />
            </Section>
            <Section Icon={Wallet} label="Extras" total={extras}>
              <Money
                label="Shopping"
                value={s.shoppingBudget}
                change={(shoppingBudget) => set({ shoppingBudget })}
              />
              <Money
                label="Insurance per person"
                value={s.insuranceCost}
                change={(insuranceCost) => set({ insuranceCost })}
              />
              <Money
                label="Emergency fund"
                value={s.emergencyFund}
                change={(emergencyFund) => set({ emergencyFund })}
              />
              <Money
                label="Other costs"
                value={s.miscellaneousCost}
                change={(miscellaneousCost) => set({ miscellaneousCost })}
              />
            </Section>
          </div>
          <h2>Compare estimates</h2>
          <div className="panel compare">
            <div className="row">
              <strong>Your plan</strong>
              <strong>{format(b.total)}</strong>
            </div>
            {s.days > 1 && s.stayTotal == null && (
              <div className="row">
                <span>Five-star stay</span>
                <strong>{format(luxury.totalCost)}</strong>
              </div>
            )}
            {optimization.totalSavings > 0 ? (
              <>
                <div className="row">
                  <span>{optimization.suggestions.map((x) => x.title).join(' + ')}</span>
                  <strong>{format(optimization.optimizedTotal)}</strong>
                </div>
                <button
                  className="outline full"
                  onClick={() => {
                    undo(s);
                    set(optimization.changes);
                  }}
                >
                  Apply and save {format(optimization.totalSavings)}
                </button>
              </>
            ) : (
              <p className="note">
                No lower estimate for your current settings. Published prices and checkout totals stay
                fixed.
              </p>
            )}
            {previous && (
              <button
                className="text-link"
                onClick={() => {
                  set(previous);
                  undo(undefined);
                }}
              >
                Restore previous plan
              </button>
            )}
          </div>
          <SeasonPicker />
        </div>
        <TripResultsPage />
        <RunningTotal total={b.total} />
      </div>
    </div>
  );
}
