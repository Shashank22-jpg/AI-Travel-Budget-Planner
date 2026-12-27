import React, { createContext, useContext, useState } from 'react';
import type { TripWizardState, SavedTrip } from '../types';
import { blankTrip } from '../services/places';
import { calculateTripBudget } from '../services/calculationEngine';
import { dates, prettyDate, updatePlan, defaultFare } from '../services/itinerary';

const TRIPS = 'travel_ai_trips';
const DRAFT = 'tb_draft_v1';
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function usePlans() {
  const [wizardState, setWizard] = useState<TripWizardState>(() => {
    const saved = read(DRAFT, blankTrip());
    const initial = { ...saved, departureDate: dates(saved).start };
    if (
      initial.fareOverride == null &&
      initial.travelTotal == null &&
      !saved.departureDate &&
      saved.startingLocationData &&
      saved.destinationData
    )
      Object.assign(
        initial,
        defaultFare(saved.startingLocationData, saved.destinationData, saved.transportMode),
      );
    return initial;
  });
  const [savedTrips, setTrips] = useState<SavedTrip[]>(() =>
    read<SavedTrip[]>(TRIPS, []).filter((t) => t.id !== 'sample-1'),
  );
  const [favorites, setFavorites] = useState<string[]>(() => read('tb_favorites', []));
  const [storageError, setError] = useState(false);
  function store(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setError(true);
    }
  }
  function updateWizardState(change: Partial<TripWizardState>) {
    const next = updatePlan(wizardState, change);
    setWizard(next);
    store(DRAFT, next);
  }
  function resetWizardState() {
    updateWizardState(blankTrip());
  }
  function replaceTrips(trips: SavedTrip[]) {
    store(TRIPS, trips);
    setTrips(trips);
  }
  function saveTrip() {
    const s = wizardState,
      d = s.destination!;
    const trip: SavedTrip = {
      id: 'trip-' + Date.now(),
      title: s.days + ' days in ' + d.name,
      createdAt: new Date().toISOString(),
      destinationId: d.id,
      destinationImage: d.image,
      destinationName: d.name,
      startingLocation: s.startingLocation,
      startingLocationData: s.startingLocationData,
      destinationData: s.destinationData,
      distanceKm: s.distanceKm,
      startDate: prettyDate(dates(s).start, true),
      days: s.days,
      travelers: s.travelers,
      travelStyle: s.travelStyle,
      breakdown: calculateTripBudget(s),
      plan: s,
    };
    replaceTrips([trip, ...savedTrips]);
    return trip;
  }
  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter((k) => k !== id) : [...favorites, id];
    setFavorites(next);
    store('tb_favorites', next);
  }
  return {
    wizardState,
    updateWizardState,
    resetWizardState,
    savedTrips,
    saveTrip,
    deleteTrip: (id: string) => replaceTrips(savedTrips.filter((t) => t.id !== id)),
    storageError,
    favorites,
    toggleFavorite,
  };
}
const Context = createContext<ReturnType<typeof usePlans> | null>(null);
export const TripProvider = ({ children }: { children: React.ReactNode }) => (
  <Context.Provider value={usePlans()}>{children}</Context.Provider>
);
export const useTrip = () => useContext(Context)!;
