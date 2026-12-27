import { useEffect, useState } from 'react';
import { CurrencyProvider } from './context/CurrencyContext';
import { TripProvider, useTrip } from './context/TripContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailsPage } from './pages/DestinationDetailsPage';
import { PlanTripPage } from './pages/PlanTripPage';
import { MyTripsPage } from './pages/MyTripsPage';
import { RailPage } from './pages/RailPage';
import { FaqPage } from './pages/FaqPage';

function Shell() {
  const [hash, setHash] = useState(window.location.hash);
  const [, page = 'home', id] = hash.split('/');
  const { storageError } = useTrip();
  useEffect(() => {
    function move() {
      setHash(window.location.hash);
    }
    window.addEventListener('hashchange', move);
    return () => window.removeEventListener('hashchange', move);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector('main')?.focus({ preventScroll: true });
    const title = document.querySelector('h1')?.textContent;
    document.title = title ? title + ' · Travel Budget Planner' : 'Travel Budget Planner';
  }, [hash]);
  return (
    <div className="app">
      <Navbar page={page} />
      {storageError && (
        <p className="notice" role="alert">
          Browser storage is unavailable. Changes will last until you leave the page.
        </p>
      )}
      <main key={hash} tabIndex={-1}>
        {page === 'trains' ? (
          <RailPage />
        ) : page === 'budget' ? (
          <PlanTripPage />
        ) : page === 'destinations' && id ? (
          <DestinationDetailsPage id={id} />
        ) : page === 'destinations' ? (
          <DestinationsPage />
        ) : page === 'trips' ? (
          <MyTripsPage id={id} />
        ) : page === 'guide' ? (
          <FaqPage />
        ) : (
          <HomePage />
        )}
      </main>
      <Footer />
    </div>
  );
}
export function App() {
  return (
    <CurrencyProvider>
      <TripProvider>
        <Shell />
      </TripProvider>
    </CurrencyProvider>
  );
}
export default App;
