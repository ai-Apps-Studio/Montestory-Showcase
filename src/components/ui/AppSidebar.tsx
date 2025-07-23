/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAppState } from '@/contexts/AppContext';
import { LayoutDashboard, Shield, LogOut, User } from 'lucide-react';

export function AppSidebar() {
  const { currentUser, logout, isAdmin } = useAuth();
  const { activeView, setActiveView } = useAppState();

  const navItems = [
    { id: 'studio', label: 'Studio', icon: LayoutDashboard, view: 'studio' },
  ];

  const adminNavItems = [
    { id: 'admin', label: 'Admin', icon: Shield, view: 'admin' },
  ];

  const handleLogout = async () => {
    await logout();
    // The user will be redirected automatically by the auth state change in the root App component.
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 text-gray-200">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">Sparky Studio</h1>
      </div>
      <nav className="flex-grow p-2 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.view as any)}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeView === item.view
                ? 'bg-purple-600 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.label}
          </button>
        ))}
        {isAdmin && adminNavItems.map(item => (
           <button
            key={item.id}
            onClick={() => setActiveView(item.view as any)}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeView === item.view
                ? 'bg-purple-600 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center mr-3 shrink-0">
            <User size={20} />
          </div>
          <div className="truncate">
            <p className="text-sm font-semibold text-white truncate">{currentUser?.displayName || 'User'}</p>
            <p className="text-xs text-gray-400 truncate">{currentUser?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-red-600 hover:text-white transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}