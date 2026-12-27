import { dates, prettyDate, today } from '../../services/itinerary';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  CalendarDays,
  Check,
  ChevronDown,
  MapPin,
  Minus,
  PlaneTakeoff,
  Plus,
  Users,
} from 'lucide-react';
import type { LocationData } from '../../types';
import { useTrip } from '../../context/TripContext';
import { route } from '../../services/places';
import { LocationSearchInput } from './LocationSearchInput';

export function Counter({
  label,
  n,
  min = 1,
  max = 30,
  change,
}: {
  label: string;
  n: number;
  min?: number;
  max?: number;
  change: (n: number) => void;
}) {
  return (
    <div className="counter">
      <span>{label}</span>
      <button
        type="button"
        disabled={n <= min}
        onClick={() => change(n - 1)}
        aria-label={'Decrease ' + label}
      >
        <Minus />
      </button>
      <output>{n}</output>
      <button
        type="button"
        disabled={n >= max}
        onClick={() => change(n + 1)}
        aria-label={'Increase ' + label}
      >
        <Plus />
      </button>
    </div>
  );
}

export function TripForm({ compact = false }: { compact?: boolean }) {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const [open, toggle] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const from = s.startingLocationData!,
    to = s.destinationData!;
  const { start, end, past } = dates(s);
  const fields = [
    { label: 'From', value: from.name, Icon: PlaneTakeoff },
    { label: 'To', value: to.name, Icon: MapPin },
    {
      label: 'When',
      value: prettyDate(start) + (s.days === 1 ? ' · 1 day' : ' – ' + prettyDate(end)),
      Icon: CalendarDays,
    },
    {
      label: 'Travelers',
      value: s.travelers + (s.travelers === 1 ? ' person' : ' people'),
      Icon: Users,
    },
  ];
  const close = () => {
    box.current
      ?.querySelector<HTMLButtonElement>('button[aria-expanded=true]')
      ?.focus({ preventScroll: true });
    toggle('');
  };
  useEffect(() => {
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) toggle('');
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  function select(start: LocationData, end: LocationData) {
    const next = route(start, end, s.travelStyle);
    if (end === to) {
      set({
        startingLocation: start.name,
        startingLocationData: start,
        distanceKm: next.distanceKm,
        destination: next.destination,
        transportMode: next.transportMode,
        fareOverride: undefined,
      });
    } else set(next);
    close();
  }
  return (
    <div
      ref={box}
      className={'ticket ' + (compact ? 'compact' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <div className="fields">
        {fields.map(({ label, value, Icon }, i) => (
          <div className={'cell c' + i} key={label}>
            <button
              type="button"
              className="field"
              aria-expanded={open === label}
              onClick={() => toggle(open === label ? '' : label)}
            >
              <Icon className="field-icon" />
              <span>
                <small>{label}</small>
                <strong>{value}</strong>
              </span>
              {i >= 2 && <ChevronDown className="chev" size={16} />}
            </button>
            {open === label && (
              <div className="flyout">
                {i < 2 ? (
                  <LocationSearchInput
                    label={label}
                    other={i === 0 ? to : from}
                    choose={(p) => (i === 0 ? select(p, to) : select(from, p))}
                  />
                ) : (
                  <>
                    {i === 2 ? (
                      <>
                        <label className="choose-day">
                          Departure date
                          <input
                            type="date"
                            value={start}
                            min={today()}
                            onChange={(e) => {
                              if (e.target.validity.valid && e.target.value)
                                set({ departureDate: e.target.value });
                            }}
                          />
                        </label>
                        <p className="note">
                          {past
                            ? 'Choose an upcoming date.'
                            : s.days > 1
                              ? 'Return and check-out on ' + prettyDate(end, true)
                              : 'Day trip · no overnight stay'}
                        </p>
                        <Counter label="Days" n={s.days} max={90} change={(days) => set({ days })} />
                      </>
                    ) : (
                      <>
                        <Counter
                          label="Travelers"
                          n={s.travelers}
                          change={(travelers) =>
                            set({
                              travelers,
                              rooms: Math.ceil(travelers / 2),
                              dailyLocalTransportCost:
                                (s.localTransportMode === 'Transit' &&
                                  s.dailyLocalTransportCost === 180 * s.travelers) ||
                                (s.localTransportMode === 'Bike' &&
                                  s.dailyLocalTransportCost === 480 * s.travelers)
                                  ? (s.dailyLocalTransportCost / s.travelers) * travelers
                                  : s.dailyLocalTransportCost,
                            })
                          }
                        />
                        {s.days > 1 && (
                          <Counter
                            label="Rooms"
                            n={s.rooms}
                            max={s.travelers}
                            change={(rooms) => set({ rooms })}
                          />
                        )}
                      </>
                    )}
                    <button className="finish" onClick={close}>
                      Done <Check size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
        <button className="swap" aria-label="Swap cities" onClick={() => select(to, from)}>
          <ArrowRightLeft size={16} />
        </button>
      </div>
      {!compact && (
        <a className="primary estimate" href="#/budget">
          Estimate trip cost <ArrowRight size={20} />
        </a>
      )}
    </div>
  );
}
