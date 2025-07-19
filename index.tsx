/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { AppProvider, useAppState, useAppDispatch } from './src/contexts/AppContext';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { Login } from './src/components/Login';
import { SignUp } from './src/components/SignUp';
import { ActiveView } from './src/types';
import { Loader2 } from 'lucide-react';
import { AuthenticatedApp } from './src/AuthenticatedApp';

function App() {
  const { activeView } = useAppState();
  const { setActiveView, setInfoMessage } = useAppDispatch();
  const { currentUser, isLoading: isAuthLoading } = useAuth();

  // Gestionează schimbările de vizualizare la modificarea stării de autentificare
  useEffect(() => {
    if (!isAuthLoading && !currentUser) {
      // Dacă utilizatorul se deloghează sau nu a fost niciodată logat, afișează pagina de login
      setActiveView('login');
    } else if (!isAuthLoading && currentUser && (activeView === 'login' || activeView === 'signup')) {
      // Dacă utilizatorul tocmai s-a logat sau pagina s-a reîncărcat, comută la dashboard
      setActiveView('dashboard');
    }
  }, [currentUser, isAuthLoading, activeView, setActiveView]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <Loader2 size={48} className="animate-spin text-purple-600" />
      </div>
    );
  }

  if (!currentUser) {
    if (activeView === 'signup') {
      return <SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
    }
    return <Login setActiveView={setActiveView} />;
  }

  return <AuthenticatedApp />;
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