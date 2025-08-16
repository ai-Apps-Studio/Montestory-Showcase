/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers from shared package and studio-specific
import { AuthProvider } from '@/shared/hooks/useAuth';
import { AppProvider } from './contexts/AppContext';

// Main application router
import { AppRouter } from './components/AppRouter';

/**
 * Componenta rădăcină a aplicației "Studio".
 * Setează providerii globali (Router, Autentificare, Stare Aplicație)
 * și redă router-ul principal care se ocupă de afișarea vizualizărilor.
 */
export function AppStudio() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppRouter />
          <Toaster position="bottom-right" toastOptions={{
            className: 'dark:bg-stone-700 dark:text-white',
          }}/>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}