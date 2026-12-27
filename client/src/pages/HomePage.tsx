import { TripForm } from '../components/common/TripForm';
import { Globe } from '../components/globe/Globe';
import { useTrip } from '../context/TripContext';
import { Featured } from './DestinationsPage';

export function HomePage() {
  const { wizardState: s } = useTrip();
  return (
    <>
      <div className="hero">
        <div className="wrap stage">
          <div className="intro">
            <h1>
              Where to{' '}
              <em>
                next?
                <svg aria-hidden="true" viewBox="0 0 180 20" preserveAspectRatio="none">
                  <path d="M2 16Q75 -2 175 7 Q100 6 18 18" />
                </svg>
              </em>
            </h1>
            <p>Estimate your travel, stay, food and activity costs in one place.</p>
          </div>
          <Globe from={s.startingLocationData!} to={s.destinationData!} />
          <TripForm />
        </div>
      </div>
      <Featured />
    </>
  );
}
