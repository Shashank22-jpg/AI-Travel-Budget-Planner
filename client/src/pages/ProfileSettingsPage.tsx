import { useState } from 'react';
import { Counter } from '../components/common/TripForm';
import { readDefaults } from '../services/places';
import type { TravelStyle } from '../types';

export function ProfileSettingsPage() {
  const [prefs, edit] = useState(readDefaults);
  const [status, say] = useState('');
  function store(change: Partial<typeof prefs>) {
    const next = { ...prefs, ...change };
    edit(next);
    try {
      localStorage.setItem('tb_defaults', JSON.stringify(next));
      say('Defaults saved on this device.');
    } catch {
      say('Unable to save your defaults in this browser.');
    }
  }
  return (
    <details className="preferences">
      <summary>New trip defaults</summary>
      <div className="panel">
        <Counter label="Travelers" n={prefs.travelers} change={(travelers) => store({ travelers })} />
        <label className="row">
          Travel style
          <select
            className="stay-select"
            value={prefs.style}
            onChange={(e) => store({ style: e.target.value as TravelStyle })}
          >
            <option>Budget</option>
            <option>Standard</option>
            <option>Luxury</option>
          </select>
        </label>
        <p className="note" role="status">
          {status || 'Applied when you start a new trip.'}
        </p>
      </div>
    </details>
  );
}
