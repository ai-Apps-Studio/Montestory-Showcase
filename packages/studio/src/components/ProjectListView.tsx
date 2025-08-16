/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Project } from 'packages/studio/src/types';
import { Folder, GripVertical } from 'lucide-react';

interface ProjectListViewProps {
  projects: Project[];
  onProjectSelect: (project: Project) => void;
  onReorder: (reorderedProjects: Project[]) => void;
}

export function ProjectListView({ projects, onProjectSelect, onReorder }: ProjectListViewProps) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(projects);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    onReorder(items);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="projects">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
            {projects.map((project, index) => (
              <Draggable key={project.id} draggableId={project.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`flex items-center justify-between rounded-md border border-stone-200 bg-white p-3 transition-all dark:border-stone-700 dark:bg-stone-800 ${snapshot.isDragging ? 'shadow-lg' : 'hover:border-purple-400 hover:shadow-md'}`}
                  >
                    <div className="flex flex-grow cursor-pointer items-center gap-3" onClick={() => onProjectSelect(project)}>
                      <div {...provided.dragHandleProps} className="cursor-grab p-1">
                        <GripVertical size={16} className="text-stone-400" />
                      </div>
                      <Folder size={16} className="text-purple-500" />
                      <span className="font-medium text-stone-800 dark:text-stone-100">{project.name}</span>
                    </div>
                    <p className="cursor-pointer text-xs text-stone-500 dark:text-stone-400" onClick={() => onProjectSelect(project)}>
                      Last modified: {project.modifiedDate?.toDate().toLocaleDateString() || 'N/A'}
                    </p>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}