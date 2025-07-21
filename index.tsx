/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useAppState } from './src/contexts/AppContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { AuthenticatedApp } from './src/AuthenticatedApp';
import { LoginContainer } from './src/components/containers/LoginContainer';
import { SignUpContainer } from './src/components/containers/SignUpContainer';
import { useRouteGuard } from './src/hooks/useRouteGuard';

function UnauthenticatedApp() {
  const { activeView } = useAppState();

  if (activeView === 'signup') {
    return <SignUpContainer />;
  }
  return <LoginContainer />;
}

function App() {
  const { currentUser, isLoading: isAuthLoading } = useAuth();
  useRouteGuard();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100 dark:bg-gray-900">
        <Loader2 size={48} className="animate-spin text-purple-600" />
      </div>
    );
  }

  return currentUser ? <AuthenticatedApp /> : <UnauthenticatedApp />;
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <Toaster position="bottom-center" toastOptions={{ duration: 4000 }} />
          <App />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);