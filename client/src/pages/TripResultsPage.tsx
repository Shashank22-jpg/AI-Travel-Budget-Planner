import { Bookmark, Printer, Check, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { ExpenseBreakdown, SavedTrip, TripWizardState } from '../types';
import { useTrip } from '../context/TripContext';
import { useCurrency } from '../context/CurrencyContext';
import { calculateTripBudget } from '../services/calculationEngine';

export function totals(b: ExpenseBreakdown) {
  return [
    { label: 'Travel', amount: b.transportation, color: '#15597e' },
    { label: 'Stay', amount: b.accommodation, color: '#ef612d' },
    { label: 'Food', amount: b.food, color: '#3a9986' },
    { label: 'Local transport', amount: b.localTransport, color: '#e9af3f' },
    { label: 'Activities', amount: b.activities, color: '#8c84b1' },
    { label: 'Shopping', amount: b.shopping, color: '#aa5273' },
    { label: 'Insurance', amount: b.insurance, color: '#7898be' },
    { label: 'Emergency fund', amount: b.emergency, color: '#647e49' },
    { label: 'Other', amount: b.miscellaneous, color: '#7b8693' },
  ].filter((v) => v.amount > 0);
}

export function TripResultsPage({ trip }: { trip?: SavedTrip }) {
  const { wizardState, saveTrip } = useTrip();
  const [saved, setSaved] = useState<TripWizardState>();
  const { format, currency, rates } = useCurrency();
  const s = trip?.plan || wizardState;
  const b = trip?.breakdown || calculateTripBudget(s);
  const items = totals(b);
  const count = trip?.travelers ?? s.travelers;
  const limit = trip && !trip.plan ? 0 : s.maxBudget;
  const remaining = limit - b.total;
  return (
    <aside className="receipt">
      <div className="receipt-head">
        <span>Estimated total · {currency}</span>
        <strong aria-live="polite">{format(b.total)}</strong>
        <p>
          {count > 1 ? format(b.costPerPerson) + ' per person · ' : ''}
          {format(b.dailyAverage)} per day
        </p>
        {limit > 0 && (
          <p className={remaining < 0 ? 'over' : 'under'}>
            {format(Math.abs(remaining))} {remaining < 0 ? 'over' : 'under'} budget
          </p>
        )}
      </div>
      <div className="perforation" />
      <div className="receipt-body">
        {currency !== 'INR' && (
          <div className="rate-caption">
            FX reference · {rates.asOf}
            {rates.fallback ? ' · offline' : ''}
          </div>
        )}
        <div className="stack" aria-hidden="true">
          {items.map(({ label, amount, color }) => (
            <div key={label} style={{ width: (amount / b.total) * 100 + '%', background: color }} />
          ))}
        </div>
        <dl className="rows">
          {items.map(({ label, amount, color }) => (
            <div key={label}>
              <dt>
                <i style={{ background: color }} />
                {label}
              </dt>
              <dd>
                {format(amount)}
                {(!trip || trip.plan) && (
                  <small>
                    {label === 'Travel'
                      ? s.travelTotal != null
                        ? 'Entered total'
                        : s.fareLabel
                          ? s.transportOneWay || s.returnTicket
                            ? 'Published'
                            : 'Est. return'
                          : s.fareOverride != null
                            ? 'Entered rate'
                            : 'Estimate'
                      : label === 'Stay'
                        ? s.hotelLabel
                          ? 'Published'
                          : s.stayTotal != null || s.exactRoomRate
                            ? 'Entered'
                            : 'Estimate'
                        : ''}
                  </small>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {!trip &&
          (saved === wizardState ? (
            <a href="#/trips" className="dark-btn full">
              <Check size={17} /> Saved · View my trips <ArrowRight size={16} />
            </a>
          ) : (
            <button
              className="primary full"
              onClick={() => {
                saveTrip();
                setSaved(wizardState);
              }}
            >
              <Bookmark size={18} /> Save trip
            </button>
          ))}
        <button className="print" onClick={() => window.print()}>
          <Printer size={16} /> Print or save PDF
        </button>
        <p className="note">Includes estimates. Confirm prices with each provider.</p>
      </div>
    </aside>
  );
}
