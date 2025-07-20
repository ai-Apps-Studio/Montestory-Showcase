/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { PlusCircle, Settings, LayoutDashboard, Rocket, LogOut } from 'lucide-react';
import { ProjectList } from './ProjectList';
import { Project, ActiveView } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/Button';

interface AppSidebarProps {
  onViewChange: (view: ActiveView) => void;
  onProjectSelect: (project: Project) => void;
  onNewProject: () => void;
}

const AppSidebarComponent = ({ onViewChange, onProjectSelect, onNewProject }: AppSidebarProps) => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-stone-800 text-stone-200 flex flex-col p-4 space-y-6">
      <div className="flex-shrink-0">
        <h1 className="text-2xl font-bold text-white">Sparky Studio</h1>
      </div>

      <div className="flex-shrink-0">
        <Button onClick={onNewProject} className="w-full flex items-center justify-center gap-2">
          <PlusCircle size={18} />
          New Project
        </Button>
      </div>

      <nav className="flex-1 flex flex-col space-y-2 overflow-y-auto">
        <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mt-4 mb-2">Main</h2>
        <button onClick={() => onViewChange('dashboard')} className="flex items-center gap-3 p-2 rounded-md hover:bg-stone-700 transition-colors text-left w-full">
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>
        <button onClick={() => onViewChange('showcase')} className="flex items-center gap-3 p-2 rounded-md hover:bg-stone-700 transition-colors text-left w-full">
          <Rocket size={18} />
          <span>Showcase</span>
        </button>
        
        <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mt-4 mb-2">Projects</h2>
        <div className="flex-1 overflow-y-auto -mr-2 pr-2">
            <ProjectList onProjectSelect={onProjectSelect} />
        </div>
      </nav>

      <div className="flex-shrink-0 border-t border-stone-700 pt-4 space-y-2">
        <button onClick={() => onViewChange('settings')} className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-stone-700 transition-colors text-left">
          <Settings size={18} />
          <span>Settings</span>
        </button>
        <button onClick={logout} className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-stone-700 transition-colors text-left">
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export const AppSidebar = memo(AppSidebarComponent);