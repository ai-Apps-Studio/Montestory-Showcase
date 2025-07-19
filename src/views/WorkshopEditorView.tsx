/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import type { Project, WorkshopComponent, QuizContent } from '../types';
import { AVAILABLE_COMPONENT_TYPES } from '../constants';
import { useAppContext } from '../contexts/AppContext';
import { ChevronLeft, GripVertical, Plus, Trash2, Image as ImageIcon, UploadCloud, Eye, Copy, Download, Send } from 'lucide-react';
import { useStorage } from '../hooks/useStorage';
import { ImageGalleryModal } from '../components/ImageGalleryModal';
import { PublishTemplateModal } from '../components/PublishTemplateModal';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { TextSectionEditor } from '../components/editors/TextSectionEditor';
import { ImageComponentEditor } from '../components/editors/ImageComponentEditor';
import { QuizEditor } from '../components/editors/QuizEditor';

interface WorkshopEditorViewProps {
  project: Project;
}

export const WorkshopEditorView: React.FC<WorkshopEditorViewProps> = ({ project }) => {
  const { updateProject, setActiveView, setInfoMessage, activeWorkspace } = useAppContext();
  const [editableProject, setEditableProject] = useState(project);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [editingImageComponentId, setEditingImageComponentId] = useState<string | null>(null);
  const [recentlyDeletedComponent, setRecentlyDeletedComponent] = useState<{ component: WorkshopComponent; index: number; timeoutId: NodeJS.Timeout } | null>(null);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const { uploadFile, progress, url: newImageUrl, isLoading: isUploading, error: uploadError } = useStorage();

  // Sync local state when the project prop changes
  useEffect(() => {
    setEditableProject({
      ...project,
      components: Array.isArray(project.components) ? project.components : [],
    });
    setSaveStatus('idle');
  }, [project]);

  // Cleanup undo timeout on unmount
  useEffect(() => {
    return () => {
      if (recentlyDeletedComponent) {
        clearTimeout(recentlyDeletedComponent.timeoutId);
      }
    };
  }, [recentlyDeletedComponent]);

  // Auto-save with debounce
  useEffect(() => {
    if (saveStatus !== 'saving' || isUploading) {
      return;
    }
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(async () => {
      const haveMetadataChanged = editableProject.title !== project.title || editableProject.description !== project.description;
      const haveComponentsChanged = JSON.stringify(editableProject.components) !== JSON.stringify(project.components);
      const haveCoverChanged = editableProject.coverImageUrl !== project.coverImageUrl;

      if (project.id && (haveMetadataChanged || haveComponentsChanged || haveCoverChanged)) {
        const { title, description, components, coverImageUrl } = editableProject;
        try {
          await updateProject(project.id, { title, description, components, coverImageUrl });
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (error) {
          setSaveStatus('error');
        }
      } else {
        setSaveStatus('idle');
      }
    }, 1500);

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [editableProject, project, updateProject, saveStatus, isUploading]);

  // Save new cover image URL when upload is complete
  useEffect(() => {
    if (newImageUrl && project.id) {
      updateProject(project.id, { coverImageUrl: newImageUrl })
        .then(() => setInfoMessage("Cover image updated successfully!"))
        .catch(() => {}); // Error is handled by updateProject
    }
  }, [newImageUrl, project.id, updateProject, setInfoMessage]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditableProject(prev => ({ ...prev, [name]: value }));
    setSaveStatus('saving');
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as 'draft' | 'published';
    if (!project.id) return;
    try {
      await updateProject(project.id, { status: newStatus });
      setInfoMessage(`Project status updated to "${newStatus}".`);
    } catch (error) {}
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    if (type === 'component') {
      const components = Array.from(editableProject.components || []);
      const [reorderedItem] = components.splice(source.index, 1);
      components.splice(destination.index, 0, reorderedItem);
      setEditableProject(prev => ({ ...prev, components }));
      setSaveStatus('saving');
      return;
    }

    if (type === 'question') {
      const componentId = source.droppableId;
      const component = editableProject.components?.find(c => c.id === componentId);
      if (component?.type !== 'Quiz' || !component.content || !('questions' in component.content)) return;

      const questions = Array.from(component.content.questions);
      const [reorderedQuestion] = questions.splice(source.index, 1);
      questions.splice(destination.index, 0, reorderedQuestion);

      const newContent = { ...component.content, questions };
      handleComponentContentChange(componentId, newContent);
    }
  };

  const handleAddComponent = () => {
    const newComponent: WorkshopComponent = {
      id: `comp-${Date.now()}-${Math.random()}`,
      type: 'TextSection',
      title: 'New Section',
      content: 'Start writing here...',
    };
    setEditableProject(prev => ({ ...prev, components: [...(prev.components || []), newComponent] }));
    setSaveStatus('saving');
  };

  const handleComponentChange = (componentId: string, field: 'title' | 'type', value: string) => {
    setEditableProject(prev => {
      const newComponents = prev.components?.map(c => {
        if (c.id === componentId) {
          const updatedComponent = { ...c, [field]: value };
          if (field === 'type' && value === 'Quiz' && (typeof updatedComponent.content !== 'object' || updatedComponent.content === null || !('questions' in updatedComponent.content))) {
            updatedComponent.content = { questions: [] };
          } else if (field === 'type' && value !== 'Quiz' && typeof updatedComponent.content === 'object') {
            updatedComponent.content = '';
          }
          return updatedComponent;
        }
        return c;
      }) || [];
      return { ...prev, components: newComponents };
    });
    setSaveStatus('saving');
  };

  const handleComponentContentChange = (componentId: string, content: string | QuizContent) => {
    setEditableProject(prev => ({
      ...prev,
      components: prev.components?.map(c =>
        c.id === componentId ? { ...c, content } : c
      ) || []
    }));
    setSaveStatus('saving');
  };

  const handleDuplicateComponent = (componentId: string) => {
    const components = editableProject.components || [];
    const componentIndex = components.findIndex(c => c.id === componentId);
    if (componentIndex === -1) return;

    const newComponent = JSON.parse(JSON.stringify(components[componentIndex]));
    newComponent.id = `comp-${Date.now()}-${Math.random()}`;
    newComponent.title = `Copy of ${newComponent.title}`;

    if (newComponent.type === 'Quiz' && newComponent.content?.questions) {
      newComponent.content.questions = newComponent.content.questions.map((q: any) => {
        const newQuestionId = `q-${Date.now()}-${Math.random()}`;
        const oldOptions = q.options;
        const newOptions = oldOptions.map((o: any) => ({ ...o, id: `opt-${Date.now()}-${Math.random()}` }));
        const oldCorrectOptionIndex = oldOptions.findIndex((o: any) => o.id === q.correctOptionId);
        const newCorrectOptionId = oldCorrectOptionIndex !== -1 ? newOptions[oldCorrectOptionIndex].id : null;
        return { ...q, id: newQuestionId, options: newOptions, correctOptionId: newCorrectOptionId };
      });
    }

    const newComponents = [...components];
    newComponents.splice(componentIndex + 1, 0, newComponent);
    setEditableProject(prev => ({ ...prev, components: newComponents }));
    setSaveStatus('saving');
  };

  const startComponentDelete = (componentId: string) => {
    if (recentlyDeletedComponent) clearTimeout(recentlyDeletedComponent.timeoutId);

    const components = editableProject.components || [];
    const componentIndex = components.findIndex(c => c.id === componentId);
    if (componentIndex === -1) return;

    const componentToDelete = components[componentIndex];
    const newComponents = components.filter(c => c.id !== componentId);
    setEditableProject(prev => ({ ...prev, components: newComponents }));
    setSaveStatus('saving');

    const timeoutId = setTimeout(() => setRecentlyDeletedComponent(null), 7000);
    setRecentlyDeletedComponent({ component: componentToDelete, index: componentIndex, timeoutId });
  };

  const handleUndoDelete = () => {
    if (!recentlyDeletedComponent) return;
    clearTimeout(recentlyDeletedComponent.timeoutId);
    const newComponents = Array.from(editableProject.components || []);
    newComponents.splice(recentlyDeletedComponent.index, 0, recentlyDeletedComponent.component);
    setEditableProject(prev => ({ ...prev, components: newComponents }));
    setSaveStatus('saving');
    setRecentlyDeletedComponent(null);
  };

  const handleExportToJson = () => {
    const fileName = `${editableProject.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'project'}.json`;
    const jsonBlob = new Blob([JSON.stringify(editableProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(jsonBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project.id || !activeWorkspace?.id) return;

    const fileExtension = file.name.split('.').pop();
    const path = `workspaces/${activeWorkspace.id}/projects/${project.id}/coverImage_${Date.now()}.${fileExtension}`;
    uploadFile(file, path);
  };

  const renderSaveStatus = () => {
    switch (saveStatus) {
      case 'saving': return <span className="text-xs text-stone-500 animate-pulse">Saving...</span>;
      case 'saved': return <span className="text-xs text-green-600">Saved</span>;
      case 'error': return <span className="text-xs text-red-600">Error saving</span>;
      default: return <span className="text-xs text-stone-500 h-4"></span>;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-stone-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveView('dashboard')} className="text-stone-500 hover:text-stone-800 transition-colors" aria-label="Back to Dashboard"><ChevronLeft size={24}/></button>
          <input type="text" name="title" value={editableProject.title} onChange={handleInputChange} className="text-2xl font-bold text-stone-800 bg-transparent focus:outline-none focus:ring-0 border-none p-0 w-full" placeholder="Project Title"/>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-24 text-right">{renderSaveStatus()}</div>
          <label htmlFor="status-select" className="text-sm font-medium text-stone-600">Status:</label>
          <select id="status-select" value={project.status} onChange={handleStatusChange} className="p-2 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button onClick={() => setActiveView('project-preview')} className="flex items-center gap-2 px-3 py-2 bg-white border border-stone-300 text-stone-700 text-sm font-medium rounded-md hover:bg-stone-100 transition-colors"><Eye size={16} /><span>Preview</span></button>
          <button onClick={handleExportToJson} className="flex items-center gap-2 px-3 py-2 bg-white border border-stone-300 text-stone-700 text-sm font-medium rounded-md hover:bg-stone-100 transition-colors"><Download size={16} /><span>Export</span></button>
          <button onClick={() => setIsPublishModalOpen(true)} className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors shadow-sm"><Send size={16} /><span>Publish to Showcase</span></button>
        </div>
      </header>

      {isGalleryOpen && <ImageGalleryModal project={project} onClose={() => setIsGalleryOpen(false)} onImageSelect={(url: string) => { if (editingImageComponentId) handleComponentContentChange(editingImageComponentId, url); setIsGalleryOpen(false); }} />}
      {isPublishModalOpen && <PublishTemplateModal project={editableProject} onClose={() => setIsPublishModalOpen(false)} />}

      <main className="flex-1 p-6 overflow-y-auto">
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <label htmlFor="description" className="text-lg font-semibold text-stone-700">Description</label>
            <textarea id="description" name="description" value={editableProject.description || ''} onChange={handleInputChange} rows={5} className="mt-2 w-full p-2 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500" placeholder="Enter a description for your project..."></textarea>
            
            <div className="mt-6">
              <label className="text-lg font-semibold text-stone-700">Cover Image</label>
              <div className="mt-2 aspect-video w-full max-w-md bg-stone-100 rounded-lg border-2 border-dashed border-stone-300 flex items-center justify-center relative overflow-hidden">
                {isUploading && (
                  <div className="absolute inset-0 bg-white bg-opacity-80 backdrop-blur-sm flex flex-col items-center justify-center z-10 transition-opacity">
                    <p className="font-medium text-purple-700">Uploading...</p>
                    <div className="w-4/5 bg-purple-200 rounded-full h-2.5 mt-2"><div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div></div>
                    <p className="text-sm text-purple-600 mt-1">{Math.round(progress)}%</p>
                  </div>
                )}
                {editableProject.coverImageUrl ? <img src={editableProject.coverImageUrl} alt={editableProject.title} className="object-cover w-full h-full" /> : <div className="text-center text-stone-500 p-4"><ImageIcon size={48} className="mx-auto text-stone-400" /><p className="mt-2 text-sm">No cover image.</p></div>}
                {!isUploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center group">
                    <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-white text-stone-800 text-sm font-medium rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"><UploadCloud size={16} />Change Image</button>
                  </div>
                )}
              </div>
              {uploadError && <p className="text-red-600 text-sm mt-1">Upload failed: {uploadError.message}</p>}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" accept="image/png, image/jpeg, image/webp" />
            
            <div className="flex justify-between items-center mt-6 mb-4">
