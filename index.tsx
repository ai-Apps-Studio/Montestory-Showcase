/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { AppProvider, useAppState, useAppDispatch } from './src/contexts/AppContext';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { SignUp } from './src/components/SignUp';
import { Loader2 } from 'lucide-react';
import { AuthenticatedApp } from './src/AuthenticatedApp';
import { LoginContainer } from './src/components/containers/LoginContainer';

function UnauthenticatedApp() {
  const { activeView } = useAppState();
  const { setActiveView, setInfoMessage } = useAppDispatch();

  // The SignUp component will be refactored next.
  if (activeView === 'signup') {
    return <SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
  }
  return <LoginContainer />;
}

function App() {
  const { activeView } = useAppState();
  const { setActiveView } = useAppDispatch();
  const { currentUser, isLoading: isAuthLoading } = useAuth();

  // Handles view changes based on authentication state changes.
  useEffect(() => {
    if (isAuthLoading) {
      return; // Wait until authentication status is resolved
    }

    // If a user is logged in but the view is still on a public page,
    // redirect them to the dashboard. This handles fresh logins and page reloads.
    if (currentUser && (activeView === 'login' || activeView === 'signup')) {
      setActiveView('studio');
    }

    // If no user is logged in but the view is on a private page,
    // redirect them to the login screen. This handles logouts.
    if (!currentUser && activeView !== 'login' && activeView !== 'signup') {
      setActiveView('login');
    }
  }, [currentUser, isAuthLoading, activeView, setActiveView]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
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
    <AuthProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </AuthProvider>
  </React.StrictMode>
);