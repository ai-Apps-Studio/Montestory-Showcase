/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Project } from '@/types';
import { Folder } from 'lucide-react';

interface ProjectListViewProps {
  projects: Project[];
  onProjectSelect: (project: Project) => void;
  // onDragEnd handler will be added in a future step
}

export function ProjectListView({ projects, onProjectSelect }: ProjectListViewProps) {
  // The onDragEnd function will be implemented in the next step.
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    console.log('Drag ended:', result);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="projects">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
            {projects.map((project, index) => (
              <Draggable key={project.id} draggableId={project.id} index={index}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                    {/* This is the existing list item UI */}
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