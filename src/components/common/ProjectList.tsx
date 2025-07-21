/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import type { Project } from '../../types';
import { Loader2, Trash2, FilePlus2, FolderKanban, GripVertical } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';

interface ProjectListProps {
  projects: Project[];
  isLoading: boolean;
  onDeleteProject: (projectId: string) => void;
  onOpenProject: (projectId: string) => void;
  onCreateNewProject: () => void;
  onReorderProjects: (projects: Project[]) => void;
}

/**
 * A "pure" presentational component for displaying a list of user projects.
 * It is responsible only for rendering the UI based on the props it receives.
 */
export const ProjectList: React.FC<ProjectListProps> = ({
  projects,
  isLoading,
  onDeleteProject,
  onOpenProject,
  onCreateNewProject,
  onReorderProjects,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 size={32} className="animate-spin text-purple-600" />
      </div>
    );
  }

  const handleOnDragEnd = (result: DropResult) => {
    // Do nothing if the item is dropped outside the list
    if (!result.destination) return;

    const items = Array.from(projects);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Pass the newly ordered array to the container to handle saving.
    onReorderProjects(items);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3"><FolderKanban /> Your Projects</h2>
        <button
          onClick={onCreateNewProject}
          className="btn-primary flex items-center gap-2"
        >
          <FilePlus2 size={18} />
          New Project
        </button>
      </div>
      {projects.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
          <h3 className="text-lg font-medium text-slate-700">No projects yet!</h3>
          <p className="text-slate-500 mt-1">Click "New Project" to get started.</p>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleOnDragEnd}>
          <Droppable droppableId="projects">
            {(provided) => (
              <ul
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {projects.map((project, index) => (
                  <Draggable key={project.id} draggableId={project.id} index={index}>
                    {(provided) => (
                      <li
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className="bg-white rounded-lg shadow-md border border-slate-200 hover:shadow-lg transition-shadow group flex flex-col"
                      >
                        <div className="p-4 flex-grow">
                          <h3 className="font-bold text-purple-700 truncate" title={project.guideTitle || 'Untitled Project'}>{project.guideTitle || 'Untitled Project'}</h3>
                          <p className="text-xs text-slate-400 mt-1">ID: {project.id}</p>
                        </div>
                        <div className="flex justify-between items-center p-2 border-t border-slate-100">
                          <div {...provided.dragHandleProps} className="p-2 text-slate-400 cursor-grab" title="Drag to reorder">
                            <GripVertical size={16} />
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => onDeleteProject(project.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" title="Delete Project">
                              <Trash2 size={16} />
                            </button>
                            <button onClick={() => onOpenProject(project.id)} className="btn-secondary-outline text-sm">Open</button>
                          </div>
                        </div>
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
};