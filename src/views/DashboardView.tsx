/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { Loader2, Edit3, Trash2 } from 'lucide-react';
import { Project } from '../types';
import { AVAILABLE_MODULES } from '../modules';
import { useProjectContext } from '../contexts/ProjectContext';
import { useUI } from '../contexts/UIContext';
import { useProjects } from '../hooks/useProjects';

export const DashboardView: React.FC = () => {
  const { projects, isLoading, handleDeleteProject } = useProjects();
  const { setCurrentProject } = useProjectContext();
  const { setActiveView } = useUI();

  return (
    <div className="p-6">
    <h2 className="text-3xl font-bold text-purple-700 mb-6">Dashboard</h2>
    {isLoading && <Loader2 className="animate-spin mb-4" />}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map(project => (
        <div key={project.id} className="bg-white p-5 rounded-lg shadow-lg border border-purple-200 hover:shadow-xl transition-shadow">
          <h3 className="text-xl font-semibold text-purple-600 mb-2">{project.title}</h3>
          <p className="text-sm text-stone-500 mb-1">Type: {AVAILABLE_MODULES[project.productType]?.displayName || project.productType}</p>
          <p className="text-sm text-stone-500 mb-3">Last Updated: {project.updatedDate ? new Date(typeof project.updatedDate === 'string' ? project.updatedDate : project.updatedDate.toDate()).toLocaleDateString() : 'N/A'}</p>
          <div className="flex space-x-2">
            <button onClick={() => { setCurrentProject(project); setActiveView('editProject'); }} className="btn-secondary-sm flex items-center gap-1.5"><Edit3 size={14}/> Edit</button>
            <button onClick={() => handleDeleteProject(project.id)} className="btn-danger-sm flex items-center gap-1.5"><Trash2 size={14}/> Delete</button>
          </div>
        </div>
      ))}
      {projects.length === 0 && !isLoading && <p className="text-stone-600 col-span-full">No projects yet. Get started by creating one!</p>}
    </div>
  </div>
  );
};