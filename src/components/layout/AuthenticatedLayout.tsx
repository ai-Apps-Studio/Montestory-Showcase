npm /**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /**
     * Closes the dropdown if a click is detected outside of it.
     */
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    // Bind the event listener
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      // Unbind the event listener on clean up
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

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
              </div>
            </div>
            <div className="relative" ref={dropdownRef}>
              <button type="button" onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2">
                <span className="sr-only">Open user menu</span>
                <img
                  src={currentUser?.photoURL || `https://api.dicebear.com/8.x/initials/svg?seed=${currentUser?.displayName || currentUser?.email}`}
                  alt="User profile"
                  className="h-9 w-9 rounded-full bg-stone-200 object-cover"
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <button
                    onClick={() => {
                      setActiveView('settings');
                      setIsDropdownOpen(false);
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-stone-100"
                  >
                    Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-stone-100"
                  >
                    Logout
                  </button>
                </div>
              )}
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