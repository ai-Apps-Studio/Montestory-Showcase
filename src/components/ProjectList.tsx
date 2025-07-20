/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useUserProjects } from '../hooks/useUserProjects';
import { Project } from '../types';
import { Loader2, AlertCircle, Folder } from 'lucide-react';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
}

export function ProjectList({ onProjectSelect }: ProjectListProps) {
  const { projects, isLoading, error } = useUserProjects();

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-gray-400" /></div>;
  }

  if (error) {
    return <div className="p-2 text-xs text-red-600 flex items-center gap-2"><AlertCircle size={16} /> {error}</div>;
  }

  return (
    <div className="mt-4">
      <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">My Projects</h3>
      <div className="mt-2 space-y-1">
        {projects.length > 0 ? (
          projects.map(project => (
            <button key={project.id} onClick={() => onProjectSelect(project)} className="w-full text-left flex items-center gap-3 px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-purple-100 hover:text-purple-900 focus:outline-none focus:bg-purple-100">
              <Folder size={16} className="flex-shrink-0" />
              <span className="truncate">{project.guideTitle || 'Untitled Project'}</span>
            </button>
          ))
        ) : (<p className="px-2 py-2 text-sm text-gray-500">No projects yet.</p>)}
      </div>
    </div>
  );
}