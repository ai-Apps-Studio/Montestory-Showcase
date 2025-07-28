/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Loader2, Folder, FilePlus } from 'lucide-react';
import { Project } from '@/types';
import { useAppState } from '@/contexts/AppContext';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  onCreateNew: () => void;
}

export function ProjectList({ onProjectSelect, onCreateNew }: ProjectListProps) {
  const { projects, isLoadingProjects } = useAppState();

  if (isLoadingProjects) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
        <Folder size={48} className="text-stone-400" />
        <h3 className="mt-4 text-lg font-semibold">No Projects Yet</h3>
        <p className="mt-1 text-sm text-stone-500">
          Get started by creating a new project in this workspace.
        </p>
        <Button onClick={onCreateNew} className="mt-6">
          <FilePlus className="mr-2 h-4 w-4" /> Create First Project
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {projects.map(project => (
        <Card
          key={project.id}
          onClick={() => onProjectSelect(project)}
          className="cursor-pointer transition-all hover:border-purple-400 hover:shadow-lg"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Folder size={16} className="text-purple-500" />
              {project.name}
            </CardTitle>
            <CardDescription className="line-clamp-2">
              {project.description || 'No description available.'}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Last modified: {project.modifiedDate?.toDate().toLocaleDateString() || 'N/A'}
            </p>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
