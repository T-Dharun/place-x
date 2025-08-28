import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import Layout from './components/layout/Layout';
import StudentsPage from './pages/StudentsPage';
import ImportExportPage from './pages/ImportExportPage';
import AdvancedSearchPage from './pages/AdvancedSearchPage';
import { useState } from 'react';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

// Simple routing component
const AppRouter = ({ currentPage, setCurrentPage }) => {
  const renderPage = () => {
    switch (currentPage) {
      case 'students':
        return <StudentsPage />;
      case 'import':
        return <ImportExportPage />;
      case 'search':
        return <AdvancedSearchPage />;
      default:
        return <StudentsPage />;
    }
  };

  return (
    <Layout onNavigate={setCurrentPage} currentPage={currentPage}>
      {renderPage()}
    </Layout>
  );
};

// Main App component
const App = () => {
  const [currentPage, setCurrentPage] = useState('students');

  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default App;
