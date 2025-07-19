/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo, useCallback } from 'react';
import { Project } from '../types';

interface ProjectListItemProps {
  project: Project;
  onSelect: (project: Project) => void;
}

/**
 * A memoized component that displays a single project.
 * It only re-renders if its `project` or `onSelect` props change.
 */
const ProjectListItemComponent = ({ project, onSelect }: ProjectListItemProps) => {
  // This callback is memoized to ensure it's stable across re-renders,
  // which is important for the memoization of this component to be effective.
  const handleClick = useCallback(() => {
    onSelect(project);
  }, [onSelect, project]);

  return (
    <button onClick={handleClick} className="w-full text-left p-2 hover:bg-stone-700 rounded transition-colors duration-150">
      {project.name}
    </button>
  );
};

export const ProjectListItem = memo(ProjectListItemComponent);