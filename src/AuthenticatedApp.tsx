/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '@/contexts/AuthContext.tsx';
import { useAppState, useAppDispatch } from './contexts/AppContext';
import { StudioContainer } from './components/containers/StudioContainer';
import { SettingsContainer } from './components/containers/SettingsContainer';
import { ShowcaseContainer } from './components/containers/ShowcaseContainer';
import { LayoutDashboard, Gem, UserCircle } from 'lucide-react';

// A simple navigation header to switch between views
const AppHeader = () => {
    const { setActiveView } = useAppDispatch();
    const { currentUser } = useAuth(); // Assuming useAuth is available for user info

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center border-b border-stone-200 dark:border-gray-700">
            <div className="text-lg font-bold text-gray-800 dark:text-gray-100">
                Sparky Studio
            </div>
            <nav className="flex justify-center gap-6">
                <button onClick={() => setActiveView('studio')} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium">
                    <LayoutDashboard size={20} />
                    <span>Studio</span>
                </button>
                <button onClick={() => setActiveView('showcase')} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium">
                    <Gem size={20} />
                    <span>Showcase</span>
                </button>
            </nav>
            <div>
                <button onClick={() => setActiveView('account')} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400">
                    <UserCircle size={20} />
                    <span>Account</span>
                </button>
            </div>
        </header>
    )
}


/**
 * Renders the application views for an authenticated user.
 * It acts as a router, switching between different containers
 * based on the `activeView` state.
 */
export function AuthenticatedApp() {
  const { activeView } = useAppState();

  const renderActiveView = () => {
    switch (activeView) {
        case 'showcase':
            return <ShowcaseContainer />;
        case 'account': // Changed from 'settings' to 'account' for consistency
            return <SettingsContainer />; // Still renders SettingsContainer
        case 'studio':
        default:
            return <StudioContainer />;
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-gray-900 flex flex-col">
        <AppHeader />
        <main className="flex-1">
            {renderActiveView()}
        </main>
    </div>
  );
}
