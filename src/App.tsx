/**
 * Main App Component
 * Root component with routing setup and global providers
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import React from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
// Components
import ErrorBoundary from '@/components/ErrorBoundary';
import Header from '@/components/Header';
import LoadingSpinner from '@/components/LoadingSpinner';
import { PokemonProvider } from '@/contexts';
import FavoritesPage from '@/pages/FavoritesPage';
// Pages
import HomePage from '@/pages/HomePage';
import NotFoundPage from '@/pages/NotFoundPage';
import PokemonDetailPage from '@/pages/PokemonDetailPage';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (gcTime replaced cacheTime)
      retry: (failureCount, error: unknown) => {
        // Don't retry on 404 errors
        if (
          error &&
          typeof error === 'object' &&
          (('code' in error && (error as { code?: string }).code === 'ERR_BAD_REQUEST') ||
            ('status' in error && (error as { status?: number }).status === 404) ||
            ('response' in error &&
              (error as { response?: { status?: number } }).response &&
              'status' in (error as { response: { status?: number } }).response &&
              (error as { response: { status: number } }).response.status === 404))
        )
          return false;
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * App Component with routing and providers
 */
function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <PokemonProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="min-h-screen bg-gray-50" data-testid="app-ready">
              {/* Global Header */}
              <Header />

              {/* Main Content */}
              <main className="container mx-auto px-4 py-8">
                <React.Suspense fallback={<LoadingSpinner />}>
                  <Routes>
                    {/* Home Route - Pokemon List */}
                    <Route path="/" element={<HomePage />} />

                  {/* Pokemon Detail Route */}
                  <Route path="/pokemon/:id" element={<PokemonDetailPage />} />

                  {/* Favorites Route */}
                  <Route path="/favorites" element={<FavoritesPage />} />

                  {/* 404 Route */}
                  <Route path="/404" element={<NotFoundPage />} />

                  {/* Catch-all Route */}
                  <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
              </React.Suspense>
            </main>

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-8 mt-16">
              <div className="container mx-auto px-4">
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-2">Pokédex</h3>
                  <p className="text-gray-400 mb-4">
                    Your comprehensive Pokémon encyclopedia with advanced filtering and search
                    capabilities
                  </p>
                  <div className="flex justify-center space-x-4 text-sm text-gray-400">
                    <span>Built with React, TypeScript, and Tailwind CSS</span>
                    <span>•</span>
                    <span>Data from PokéAPI</span>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </Router>

        {/* React Query Devtools - Only in development */}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </PokemonProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
