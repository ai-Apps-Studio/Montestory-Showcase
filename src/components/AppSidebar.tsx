/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ActiveView, Project } from '../types';
import { LayoutDashboard, Shield, LogOut } from 'lucide-react';
import { ProjectList } from './ProjectList';

interface AppSidebarProps {
  onViewChange: (view: ActiveView) => void;
  onProjectSelect: (project: Project) => void;
  onProjectDelete: (projectId: string) => void;
  onNewProject: () => void;
}

export function AppSidebar({ onViewChange, onProjectSelect, onProjectDelete, onNewProject }: AppSidebarProps) {
  const { logout, idTokenResult } = useAuth();
  const isAdmin = idTokenResult?.claims.admin;

  return (
    <aside className="w-64 bg-stone-50 border-r border-stone-200 flex flex-col p-4">
      <div className="font-bold text-xl text-purple-700 mb-8">Sparky Studio</div>
      <nav className="flex-1 space-y-2">
        <button onClick={() => onViewChange('studio')} className="w-full text-left flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-purple-100 hover:text-purple-900">
          <LayoutDashboard size={18} />
          Studio
        </button>
        {isAdmin && (
          <button onClick={() => onViewChange('admin')} className="w-full text-left flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-purple-100 hover:text-purple-900">
            <Shield size={18} />
            Admin Panel
          </button>
        )}
        <div className="border-t border-stone-200 my-4"></div>
        <ProjectList onProjectSelect={onProjectSelect} onProjectDelete={onProjectDelete} />
      </nav>
      <div className="mt-auto">
        <button onClick={logout} className="w-full text-left flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-red-100 hover:text-red-900">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}