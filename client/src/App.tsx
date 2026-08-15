import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { TripProvider } from './context/TripContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AiFloatingWidget } from './components/ai/AiFloatingWidget';

import { HomePage } from './pages/HomePage';
import { PlanTripPage } from './pages/PlanTripPage';
import { TripResultsPage } from './pages/TripResultsPage';
import { MyTripsPage } from './pages/MyTripsPage';
import { TripDetailsPage } from './pages/TripDetailsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailsPage } from './pages/DestinationDetailsPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { AboutPage } from './pages/AboutPage';
import { FaqPage } from './pages/FaqPage';

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [pageParams, setPageParams] = useState<any>({});
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const handleNavigate = (page: string, params?: any) => {
    if ((page === 'dashboard' || page === 'my-trips' || page === 'profile') && !isAuthenticated) {
      addToast('Please sign in or register to view saved trips and account dashboard.', 'info');
      setCurrentPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentPage(page);
    if (params) setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'plan':
        return <PlanTripPage onNavigate={handleNavigate} />;
      case 'results':
        return <TripResultsPage onNavigate={handleNavigate} />;
      case 'my-trips':
        return <MyTripsPage onNavigate={handleNavigate} />;
      case 'trip-details':
        return <TripDetailsPage id={pageParams.id} onNavigate={handleNavigate} />;
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'destinations':
        return <DestinationsPage onNavigate={handleNavigate} />;
      case 'destination-details':
        return <DestinationDetailsPage id={pageParams.id} onNavigate={handleNavigate} />;
      case 'ai-assistant':
        return <AiAssistantPage onNavigate={handleNavigate} />;
      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;
      case 'signup':
        return <SignUpPage onNavigate={handleNavigate} />;
      case 'forgot-password':
        return <ForgotPasswordPage onNavigate={handleNavigate} />;
      case 'profile':
        return <ProfileSettingsPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage />;
      case 'faq':
        return <FaqPage />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-slate-950">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer onNavigate={handleNavigate} />
      <AiFloatingWidget onNavigate={handleNavigate} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <TripProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </TripProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
};

export default App;