import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SparklesLayout } from './components/layout/SparklesLayout.pwa';
import { FullPageSpinner } from '../../shared/components/ui/Spinners';

// Uneltele încărcate prin lazy-loading, cu căi actualizate la noua structură
const LiteColoringPageGenerator = React.lazy(() => import('./generators/LiteColoringPageGenerator.pwa'));
const MemoryGameGenerator = React.lazy(() => import('./generators/MemoryGameGenerator.pwa'));
const SparklesLandingPage = React.lazy(() => import('./pages/SparklesLandingPage.pwa'));

export function SparklesPwaApp() {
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
          {/* Redirecționează orice altă cale către pagina principală */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
