import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './pages/HomePage';
import { OfferDesignerPage } from './pages/OfferDesignerPage';
import { ProfitAnalysisPage } from './pages/ProfitAnalysisPage';
import { LoginPage } from './pages/LoginPage';

// Create TanStack Query client for future Spring Boot REST API integration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

type AppPage = 'home' | 'designer' | 'profit';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('kentiva_auth') === 'true';
  });
  const [currentPage, setCurrentPage] = useState<AppPage>('home');

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    // Smooth scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    sessionStorage.removeItem('kentiva_auth');
    setIsAuthenticated(false);
    setCurrentPage('home');
  };

  return (
    <QueryClientProvider client={queryClient}>
      {!isAuthenticated ? (
        <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />
      ) : currentPage === 'home' ? (
        <HomePage onNavigate={handleNavigate} onLogout={handleLogout} />
      ) : currentPage === 'designer' ? (
        <OfferDesignerPage onNavigate={handleNavigate} onLogout={handleLogout} />
      ) : (
        <ProfitAnalysisPage onNavigate={handleNavigate} onLogout={handleLogout} />
      )}
    </QueryClientProvider>
  );
};

export default App;
