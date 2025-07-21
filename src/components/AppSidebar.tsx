/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAppDispatch } from '../contexts/AppContext';
import { LayoutDashboard, LogOut, Shield } from 'lucide-react';

/**
 * The main sidebar for the authenticated application.
 * It provides navigation and actions like logging out.
 * It conditionally renders the Admin button based on user role.
 */
export const AppSidebar: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { setActiveView } = useAppDispatch();

  const handleLogout = async () => {
    try {
      await logout();
      // The main App component will handle redirecting to the login view.
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  return (
    <aside className="w-64 bg-slate-800 text-white p-4 flex flex-col">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-purple-400">Sparky Studio</h2>
        <p className="text-sm text-slate-400 truncate">{currentUser?.email}</p>
      </div>
      <nav className="flex-grow">
        <ul>
          <li>
            <button onClick={() => setActiveView('studio')} className="w-full text-left flex items-center gap-3 p-2 rounded-md hover:bg-slate-700 transition-colors">
              <LayoutDashboard size={20} /> Studio
            </button>
          </li>
          {currentUser?.isAdmin && (
            <li>
              <button onClick={() => setActiveView('admin')} className="w-full text-left flex items-center gap-3 p-2 rounded-md hover:bg-slate-700 transition-colors mt-2">
                <Shield size={20} /> Admin Panel
              </button>
            </li>
          )}
        </ul>
      </nav>
      <div className="mt-auto">
        <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 p-2 rounded-md hover:bg-red-500/20 text-red-400 transition-colors">
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
};