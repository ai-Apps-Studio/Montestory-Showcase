npm /**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch, useAppState } from '../../contexts/AppContext';

/**
 * A shared layout for authenticated pages, providing a consistent
 * header with navigation and a main content area.
 */
export function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { logout, currentUser } = useAuth();
  const { activeView } = useAppState();
  const { setActiveView } = useAppDispatch();

  const handleLogout = async () => {
    await logout();
  };

  const NavLink = ({ view, label }: { view: string, label: string }) => (
    <button
      onClick={() => setActiveView(view as any)}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
        activeView === view
          ? 'text-white bg-purple-600'
          : 'text-gray-500 hover:bg-stone-100 hover:text-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <span className="text-2xl font-bold text-purple-600">Sparky Studio</span>
              <div className="flex space-x-4">
                <NavLink view="studio" label="Studio" />
                <NavLink view="settings" label="Settings" />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={handleLogout} className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
                Logout
              </button>
              <img
                src={currentUser?.photoURL || `https://api.dicebear.com/8.x/initials/svg?seed=${currentUser?.displayName || currentUser?.email}`}
                alt="User profile"
                className="h-9 w-9 rounded-full bg-stone-200 object-cover"
              />
            </div>
          </div>
        </nav>
      </header>
      <main className="flex-1 container mx-auto p-8">
        {children}
      </main>
    </div>
  );
}