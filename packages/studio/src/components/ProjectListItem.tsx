/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { Project } from 'packages/studio/src/types';
import { Folder } from 'lucide-react';

interface ProjectListItemProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const ProjectListItemComponent: React.FC<ProjectListItemProps> = ({ project, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(project)}
      className="group flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm font-medium text-stone-700 hover:bg-purple-100 dark:text-stone-300 dark:hover:bg-stone-700"
    >
      <Folder size={16} className="flex-shrink-0 text-stone-500 dark:text-stone-400" />
      <span className="truncate">{project.title || 'Untitled Project'}</span>
    </button>
  );
};

export const ProjectListItem = memo(ProjectListItemComponent);