/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useUserProjects } from '../hooks/useUserProjects';
import { Project } from '../types';
import { Loader2, AlertCircle, Folder, Trash2 } from 'lucide-react';

const functions = getFunctions();
const deleteProjectFn = httpsCallable<{ projectId: string }, { success: boolean }>(
  functions,
  'deleteProject'
);

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  onProjectDelete: (projectId: string) => void;
}

export function ProjectList({ onProjectSelect, onProjectDelete }: ProjectListProps) {
  const { projects, isLoading, error } = useUserProjects();

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-gray-400" /></div>;
  }

  if (error) {
    return <div className="p-2 text-xs text-red-600 flex items-center gap-2"><AlertCircle size={16} /> {error}</div>;
  }

  const handleDelete = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation(); // Prevent the onProjectSelect from firing

    if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteProjectFn({ projectId });
      // Notify parent component that a project was deleted
      onProjectDelete(projectId);
      // The onSnapshot listener in useUserProjects will handle the UI update automatically.
    } catch (err) {
      console.error("Failed to delete project:", err);
      // Optionally, show an error message to the user
    }
  };

  return (
    <div className="mt-4">
      <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">My Projects</h3>
      <div className="mt-2 space-y-1">
        {projects.length > 0 ? (
          projects.map(project => (
            <div key={project.id} className="group flex items-center justify-between w-full text-left px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-purple-100 hover:text-purple-900 focus:outline-none focus:bg-purple-100" onClick={() => onProjectSelect(project)} role="button" tabIndex={0}>
              <div className="flex items-center gap-3 truncate">
                <Folder size={16} className="flex-shrink-0" />
                <span className="truncate">{project.guideTitle || 'Untitled Project'}</span>
              </div>
              <button onClick={(e) => handleDelete(e, project.id!)} className="p-1 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100" aria-label={`Delete project ${project.guideTitle || 'Untitled Project'}`}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        ) : (<p className="px-2 py-2 text-sm text-gray-500">No projects yet.</p>)}
      </div>
    </div>
  );
}