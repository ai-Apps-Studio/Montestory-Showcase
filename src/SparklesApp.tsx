import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SparklesLayout } from './components/layout/SparklesLayout';
import { FullPageSpinner } from './components/ui/Spinners';

// Lazy-loaded tools
const LiteColoringPageGenerator = React.lazy(() => import('./pages/sparkles/tools/LiteColoringPageGenerator.web'));
const MemoryGameGenerator = React.lazy(() => import('./pages/sparkles/tools/MemoryGameGenerator.web'));
const SparklesLandingPage = React.lazy(() => import('./pages/sparkles/public/SparklesLandingPage.tsx'));

export function SparklesApp() {
  return (
    <BrowserRouter>
      <Toaster position="bottom-right" />
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          <Route element={<SparklesLayout />}>
            <Route path="/" element={<SparklesLandingPage />} />
            <Route path="/tools/coloring-page" element={<LiteColoringPageGenerator />} />
            <Route path="/tools/memory-game" element={<MemoryGameGenerator />} />
          </Route>
          {/* Redirect any other path to the main tool */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
