/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Plus, LayoutDashboard, Settings, Folder, Trash2, BookOpen, Palette, Tag as TagIcon, Users, Sun, Moon, Gift, Loader2, Search, X, LayoutGrid } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Project, ActiveView } from '../types';

interface AppSidebarProps {
  onViewChange: (view: ActiveView) => void;
  onProjectSelect: (project: Project) => void;
  onNewProject: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ onViewChange, onProjectSelect, onNewProject }) => {
  const {
    projects,
    userWorkspaces,
    activeWorkspace,
    setActiveWorkspace,
    isLoadingProjects,
    isLoadingWorkspaces,
    appSettings,
    setAppSettings,
    isGiftModeActive,
    setIsGiftModeActive,
    categories,
    tags
  } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');

  const toggleTheme = () => {
    const newTheme = appSettings.theme === 'light' ? 'dark' : 'light';
    setAppSettings({
      ...appSettings,
      theme: newTheme,
    });
  };

  const handleWorkspaceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newWorkspace = userWorkspaces.find(ws => ws.id === e.target.value) || null;
    setActiveWorkspace(newWorkspace);
  };

  const statusIndicator: { [key: string]: string } = {
    draft: 'bg-stone-400',
    published: 'bg-green-500',
  };

  const filteredProjects = useMemo(() => {
    if (!searchTerm) {
      return projects;
    }
    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    return projects.filter(p => {
      // Verifică titlul proiectului
      if (p.title.toLowerCase().includes(lowerCaseSearchTerm)) {
        return true;
      }
      // Verifică categoria proiectului
      const category = categories.find(c => c.id === p.categoryId);
      if (category && category.name.toLowerCase().includes(lowerCaseSearchTerm)) {
        return true;
      }
      // Verifică etichetele proiectului
      const projectTags = p.tagIds?.map(tagId => tags.find(t => t.id === tagId)).filter(Boolean);
      if (projectTags?.some(tag => tag!.name.toLowerCase().includes(lowerCaseSearchTerm))) {
        return true;
      }
      return false;
    });
  }, [projects, searchTerm, categories, tags]);

  return (
    <aside className="w-64 bg-stone-50 border-r border-stone-200 flex flex-col h-screen">
      <div className="p-4 border-b border-stone-200">
        <div className="flex items-center gap-2 mb-4">
          <img src="/sparky-logo.png" alt="Sparky" className="h-8 w-auto" />
          <h1 className="text-xl font-bold text-stone-800">Sparky Studio</h1>
        </div>
        {isLoadingWorkspaces ? (
          <div className="p-2"><Loader2 className="animate-spin text-purple-500" /></div>
        ) : (
          <div className="p-2">
            <select value={activeWorkspace?.id || ''} onChange={handleWorkspaceChange} className="w-full p-2 border border-stone-300 rounded-md bg-white text-sm">
              {userWorkspaces.map(ws => (
                <option key={ws.id} value={ws.id}>{ws.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="p-4 border-b border-stone-200">
        <button onClick={onNewProject} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 transition-colors">
          <Plus size={18} /> New Project
        </button>
      </div>

      <nav className="flex-grow overflow-y-auto">
        <div className="px-2 py-2">
          <h2 className="px-2 text-xs font-semibold text-stone-500 uppercase tracking-wider">Projects</h2>
          <div className="p-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-1.5 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          {isLoadingProjects ? (
            <div className="p-2 space-y-2">
              <div className="flex items-center p-2"><Loader2 className="animate-spin text-purple-500 mr-2" /> Loading...</div>
            </div>
          ) : (
            <ul className="mt-1">
              {filteredProjects.map(project => (
                <li key={project.id}>
                  <button onClick={() => onProjectSelect(project)} className="w-full text-left flex items-center justify-between px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Folder size={16} className="flex-shrink-0" />
                      <span className="truncate">{project.title}</span>
                    </div>
                    <span className={`h-2 w-2 rounded-full flex-shrink-0 ${statusIndicator[project.status] || 'bg-stone-300'}`}></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-stone-200">
        <ul className="space-y-1">
          <li><button onClick={() => onViewChange('dashboard')} className="w-full text-left flex items-center px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800"><LayoutDashboard size={16} className="mr-2" /> Dashboard</button></li>
          <li><button onClick={() => onViewChange('showcase')} className="w-full text-left flex items-center px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800">
            <LayoutGrid size={16} className="mr-2" /> Showcase
          </button></li>
          <li>
            <button onClick={() => onViewChange('settings')} className="w-full text-left flex items-center px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800">
              <Settings size={16} className="mr-2" /> Settings
            </button>
          </li>
        </ul>
      </div>

      <div className="p-4 border-t border-stone-200 mt-auto">
        <div className="flex items-center justify-between">
          <button onClick={toggleTheme} className="flex items-center gap-2 text-sm text-stone-600 hover:text-purple-700">
            {appSettings.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            <span>{appSettings.theme === 'light' ? 'Dark' : 'Light'} Mode</span>
          </button>
          <button onClick={() => setIsGiftModeActive(!isGiftModeActive)} className={`p-1 rounded-full ${isGiftModeActive ? 'bg-purple-200 text-purple-700' : 'text-stone-500 hover:bg-stone-200'}`}>
            <Gift size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};