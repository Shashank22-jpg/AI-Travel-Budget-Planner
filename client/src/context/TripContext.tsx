import React, { createContext, useContext, useState, useEffect } from 'react';
import { TripWizardState, SavedTrip, Destination } from '../types';
import { POPULAR_DESTINATIONS } from '../data/destinationsData';

interface TripContextType {
  wizardState: TripWizardState;
  updateWizardState: (partial: Partial<TripWizardState>) => void;
  resetWizardState: () => void;
  savedTrips: SavedTrip[];
  saveTrip: (tripData: Omit<SavedTrip, 'id' | 'createdAt'>) => SavedTrip;
  deleteTrip: (id: string) => void;
}

const initialWizardState: TripWizardState = {
  startingLocation: 'Hyderabad',
  destination: POPULAR_DESTINATIONS[0],
  selectedMonth: 'October',
  days: 5,
  travelers: 2,
  rooms: 1,
  transportMode: 'Flight',
  transportOneWay: false,
  accommodationType: '3-Star Hotel',
  nightlyHotelRate: 3500,
  foodPreference: 'Standard',
  dailyFoodCostPerPerson: 1500,
  selectedActivities: [POPULAR_DESTINATIONS[0].activities[0]],
  customActivities: [],
  localTransportMode: 'Taxi',
  dailyLocalTransportCost: 1200,
  shoppingBudget: 5000,
  insuranceCost: 1500,
  emergencyFund: 3000,
  miscellaneousCost: 2000,
  travelStyle: 'Standard',
  maxBudget: 60000
};

const TripContext = createContext<TripContextType | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wizardState, setWizardState] = useState<TripWizardState>(initialWizardState);
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>(() => {
    const local = localStorage.getItem('travel_ai_trips');
    if (local) {
      try { return JSON.parse(local); } catch (e) {}
    }
    return [
      {
        id: 'sample-1',
        title: '5-Day Manali Alpine Gateway',
        destinationId: 'manali',
        destinationName: 'Manali',
        destinationImage: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
        startingLocation: 'Delhi',
        startDate: 'October 2026',
        travelers: 2,
        days: 5,
        breakdown: {
          transportation: 8400,
          accommodation: 14000,
          food: 15000,
          activities: 6400,
          localTransport: 6000,
          shopping: 5000,
          insurance: 1500,
          emergency: 3000,
          miscellaneous: 2000,
          total: 61300,
          costPerPerson: 30650,
          dailyAverage: 12260
        },
        travelStyle: 'Standard',
        createdAt: new Date().toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('travel_ai_trips', JSON.stringify(savedTrips));
  }, [savedTrips]);

  const updateWizardState = (partial: Partial<TripWizardState>) => {
    setWizardState(prev => ({ ...prev, ...partial }));
  };

  const resetWizardState = () => {
    setWizardState(initialWizardState);
  };

  const saveTrip = (tripData: Omit<SavedTrip, 'id' | 'createdAt'>): SavedTrip => {
    const newTrip: SavedTrip = {
      ...tripData,
      id: 'trip-' + Date.now(),
      createdAt: new Date().toISOString()
    };
    setSavedTrips(prev => [newTrip, ...prev]);
    return newTrip;
  };

  const deleteTrip = (id: string) => {
    setSavedTrips(prev => prev.filter(t => t.id !== id));
  };

  return (
    <TripContext.Provider value={{ wizardState, updateWizardState, resetWizardState, savedTrips, saveTrip, deleteTrip }}>
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => {
  const context = useContext(TripContext);
  if (!context) throw new Error('useTrip must be used within TripProvider');
  return context;
};