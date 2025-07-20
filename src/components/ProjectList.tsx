/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { useUserProjects } from '../hooks/useUserProjects';
import { Project } from '../types';
import { Loader2, AlertCircle, Folder, Trash2, Pencil, Check, X, Copy } from 'lucide-react';

const functions = getFunctions();
const deleteProjectFn = httpsCallable<{ projectId: string }, { success: boolean }>(
  functions,
  'deleteProject'
);
const updateProjectTitleFn = httpsCallable<{ projectId: string; newTitle: string }, { success: boolean }>(
  functions,
  'updateProjectTitle'
);
const updateProjectOrderFn = httpsCallable<{ orderedProjectIds: string[] }, { success: boolean }>(
  functions,
  'updateProjectOrder'
);
const duplicateProjectFn = httpsCallable<{ projectId: string }, Project>(
  functions,
  'duplicateProject'
);

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  onProjectDelete: (projectId: string) => void;
}

export function ProjectList({ onProjectSelect, onProjectDelete }: ProjectListProps) {
  const { projects, isLoading, error } = useUserProjects();
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const [localProjects, setLocalProjects] = useState<Project[]>([]);

  useEffect(() => {
    setLocalProjects(projects);
  }, [projects]);

  if (isLoading) {
    return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-gray-400" /></div>;
  }

  if (error) {
    return <div className="p-2 text-xs text-red-600 flex items-center gap-2"><AlertCircle size={16} /> {error}</div>;
  }

  const handleEditClick = (e: React.MouseEvent, project: Project) => {
    e.stopPropagation();
    setEditing({ id: project.id!, title: project.guideTitle || '' });
  };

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

  const handleDuplicate = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    try {
      // The onSnapshot listener in useUserProjects will handle the UI update automatically.
      await duplicateProjectFn({ projectId });
    } catch (err) {
      console.error("Failed to duplicate project:", err);
      // Optionally, show an error message to the user
    }
  };

  const handleTitleSave = async () => {
    if (!editing) return;
    try {
      await updateProjectTitleFn({ projectId: editing.id, newTitle: editing.title });
      // The onSnapshot listener will update the UI automatically.
    } catch (err) {
      console.error("Failed to update title:", err);
      // Optionally show an error to the user
    } finally {
      setEditing(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleTitleSave();
    } else if (e.key === 'Escape') {
      setEditing(null);
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const reorderedProjects = Array.from(localProjects);
    const [movedItem] = reorderedProjects.splice(source.index, 1);
    reorderedProjects.splice(destination.index, 0, movedItem);

    // Optimistic UI update
    setLocalProjects(reorderedProjects);

    // Persist the new order to the backend
    const orderedProjectIds = reorderedProjects.map(p => p.id!);
    updateProjectOrderFn({ orderedProjectIds }).catch(err => {
      console.error("Failed to save new order, reverting UI.", err);
      // Revert UI on failure
      setLocalProjects(projects);
    });
  };

  return (
    <div className="mt-4">
      <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">My Projects</h3>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="project-list">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="mt-2 space-y-1">
              {localProjects.length > 0 ? (
                localProjects.map((project, index) => (
                  <Draggable key={project.id} draggableId={project.id!} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`group flex items-center justify-between w-full text-left px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-purple-100 focus-within:bg-purple-100 ${snapshot.isDragging ? 'bg-purple-200 shadow-lg' : ''}`}
                        onClick={() => !editing && onProjectSelect(project)}
                        role="button"
                        tabIndex={0}
                      >
                        {editing?.id === project.id ? (
                          <div className="flex items-center gap-1 w-full">
                            <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} onKeyDown={handleKeyDown} onBlur={() => setEditing(null)} autoFocus className="w-full bg-white border border-purple-300 rounded px-1 py-0 text-sm" />
                            <button onClick={handleTitleSave} className="p-1 rounded-full text-green-600 hover:bg-green-200"><Check size={14} /></button>
                            <button onClick={() => setEditing(null)} className="p-1 rounded-full text-red-600 hover:bg-red-200"><X size={14} /></button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-3 truncate">
                              <Folder size={16} className="flex-shrink-0" />
                              <span className="truncate">{project.guideTitle || 'Untitled Project'}</span>
                            </div>
                            <div className="flex items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                    <button onClick={(e) => handleDuplicate(e, project.id!)} className="p-1 rounded-full text-gray-500 hover:bg-gray-300 hover:text-gray-800" aria-label={`Duplicate project ${project.guideTitle || 'Untitled Project'}`}><Copy size={14} /></button>
                              <button onClick={(e) => handleEditClick(e, project)} className="p-1 rounded-full text-gray-500 hover:bg-gray-300 hover:text-gray-800" aria-label={`Edit title for ${project.guideTitle || 'Untitled Project'}`}><Pencil size={14} /></button>
                              <button onClick={(e) => handleDelete(e, project.id!)} className="p-1 rounded-full text-gray-500 hover:bg-red-200 hover:text-red-600" aria-label={`Delete project ${project.guideTitle || 'Untitled Project'}`}><Trash2 size={14} /></button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </Draggable>
                ))
              ) : (<p className="px-2 py-2 text-sm text-gray-500">No projects yet.</p>)}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}