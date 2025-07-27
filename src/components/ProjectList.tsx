/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project } from '@/types';
import { Loader2, AlertCircle } from 'lucide-react';
import { ProjectListItem } from './ProjectListItem';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  // In a future step, we will connect this to a real data source.
}

// Mock data for demonstration purposes.
const mockProjects: Project[] = [
  { id: 'proj_1', title: 'My First Storybook' },
  { id: 'proj_2', title: 'Safari Adventure Kit' },
  { id: 'proj_3', title: 'Ocean Life Coloring Pages' },
];

export function ProjectList({ onProjectSelect }: ProjectListProps) {
  const isLoading = false; // Placeholder for data fetching state
  const error = null; // Placeholder for error state

  if (isLoading) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-2 text-sm text-red-600 flex items-center gap-2">
        <AlertCircle size={16} /> {error}
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h3 className="px-2 text-xs font-semibold text-stone-500 uppercase tracking-wider dark:text-stone-400">
        My Projects
      </h3>
      <div className="mt-2 space-y-1">
        {mockProjects.map((project) => (
          <ProjectListItem
            key={project.id}
            project={project}
            onSelect={onProjectSelect}
          />
        ))}
      </div>
    </div>
  );
}