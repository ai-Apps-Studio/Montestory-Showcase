/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project } from '../../types';
import { FileText, PlusCircle } from 'lucide-react';

interface ProjectListProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateNew: () => void;
}

/**
 * A component that displays a list of user's projects.
 */
export function ProjectList({ projects, activeProjectId, onSelectProject, onCreateNew }: ProjectListProps) {
  return (
    <div className="p-4 h-full flex flex-col bg-stone-50 dark:bg-gray-900 border-r border-stone-200 dark:border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">My Projects</h3>
        <button onClick={onCreateNew} className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900 transition-colors">
          <PlusCircle size={16} />
          <span>New</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto -mr-4 pr-3 space-y-1">
        {projects.map((project) => (
          <button key={project.id} onClick={() => onSelectProject(project.id)} className={`w-full flex items-center space-x-3 p-2 rounded-lg text-left transition-colors ${project.id === activeProjectId ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-semibold' : 'text-gray-600 dark:text-gray-300 hover:bg-stone-200 dark:hover:bg-gray-800'}`}>
            <FileText size={18} className="flex-shrink-0" />
            <span className="truncate">{project.guideTitle || 'Untitled Project'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}