import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './pages/HomePage';
import { OfferDesignerPage } from './pages/OfferDesignerPage';
import { ProfitAnalysisPage } from './pages/ProfitAnalysisPage';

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
  const [currentPage, setCurrentPage] = useState<AppPage>('home');

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    // Smooth scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <QueryClientProvider client={queryClient}>
      {currentPage === 'home' ? (
        <HomePage onNavigate={handleNavigate} />
      ) : currentPage === 'designer' ? (
        <OfferDesignerPage onNavigate={handleNavigate} />
      ) : (
        <ProfitAnalysisPage onNavigate={handleNavigate} />
      )}
    </QueryClientProvider>
  );
};

export default App;
