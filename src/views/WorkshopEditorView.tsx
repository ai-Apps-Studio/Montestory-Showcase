/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Project, WorkshopComponent, AVAILABLE_COMPONENT_TYPES, UserWorkspace, QuizContent } from '../types';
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

  // Sincronizează starea locală când prop-ul `project` se schimbă
  useEffect(() => {
    setEditableProject({
      ...project,
      components: Array.isArray(project.components) ? project.components : [],
    });
    setSaveStatus('idle');
  }, [project]);

  // Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => {
    return () => recentlyDeletedComponent && clearTimeout(recentlyDeletedComponent.timeoutId);
  }, [recentlyDeletedComponent]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project.id || !activeWorkspace?.id) return;

    const fileExtension = file.name.split('.').pop();
    const path = `workspaces/${activeWorkspace.id}/projects/${project.id}/coverImage_${Date.now()}.${fileExtension}`;
    uploadFile(file, path);
  };

  // Efect pentru a salva URL-ul imaginii după ce încărcarea s-a finalizat
  useEffect(() => {
    if (newImageUrl && project.id) {
      updateProject(project.id, { coverImageUrl: newImageUrl })
        .then(() => {
          setInfoMessage("Cover image updated successfully!");
          // Starea locală se va actualiza automat prin prop-ul `project`
          // care este reactiv la schimbările din baza de date.
        })
        .catch(() => {
          // Eroarea este deja gestionată în `updateProject`
        });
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
    } catch (error) {
      // Eroarea este deja gestionată și afișată de funcția din context.
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Handle reordering of main components
    if (type === 'component') {
      const components = Array.from(editableProject.components || []);
      const [reorderedItem] = components.splice(source.index, 1);
      components.splice(destination.index, 0, reorderedItem);
      setEditableProject(prev => ({ ...prev, components }));
      setSaveStatus('saving');
      return;
    }

    // Handle reordering of quiz questions
    if (type === 'question') {
      const componentId = source.droppableId;
      const componentIndex = editableProject.components?.findIndex(c => c.id === componentId);
      if (componentIndex === -1) return;

      const targetComponent = editableProject.components[componentIndex];
      if (targetComponent.type !== 'Quiz' || !targetComponent.content || !('questions' in targetComponent.content)) return;

      const questions = Array.from(targetComponent.content.questions);
      const [reorderedQuestion] = questions.splice(source.index, 1);
      questions.splice(destination.index, 0, reorderedQuestion);

      const newComponents = Array.from(editableProject.components);
      newComponents[componentIndex] = {
        ...targetComponent,
        content: { ...targetComponent.content, questions: questions }
      };

      setEditableProject(prev => ({ ...prev, components: newComponents }));
      setSaveStatus('saving');
    }
  };

  const handleAddComponent = () => {
    const newComponent: WorkshopComponent = {
      id: `comp-${Date.now()}-${Math.random()}`, // ID unic simplu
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
          // If we change the type to Quiz, initialize the content structure
          if (field === 'type' && value === 'Quiz' && (typeof updatedComponent.content !== 'object' || updatedComponent.content === null || !('questions' in updatedComponent.content))) {
            updatedComponent.content = { questions: [] };
          }
          // If we change type away from Quiz, we might want to reset content to a string
          else if (field === 'type' && value !== 'Quiz' && typeof updatedComponent.content === 'object') {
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

  const handleSelectImage = (imageUrl: string) => {
    if (!editingImageComponentId) return;
    handleComponentContentChange(editingImageComponentId, imageUrl);
    setIsGalleryOpen(false);
  };

  const handleComponentContentChange = (componentId: string, content: string) => {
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

    const componentToDuplicate = components[componentIndex];

    // Deep copy and create new IDs
    const newComponent = JSON.parse(JSON.stringify(componentToDuplicate));
    
    newComponent.id = `comp-${Date.now()}-${Math.random()}`;
    newComponent.title = `Copy of ${newComponent.title}`;

    // If it's a quiz, we need to regenerate all nested IDs to avoid conflicts
    if (newComponent.type === 'Quiz' && typeof newComponent.content === 'object' && newComponent.content && 'questions' in newComponent.content) {
      (newComponent.content as QuizContent).questions = (newComponent.content as QuizContent).questions.map((q: QuizQuestion) => {
        const newQuestionId = `q-${Date.now()}-${Math.random()}`;
        
        const oldOptions = q.options;
        const newOptions = oldOptions.map((o: QuizOption) => ({
          ...o,
          id: `opt-${Date.now()}-${Math.random()}`
        }));

        const oldCorrectOptionId = q.correctOptionId;
        let newCorrectOptionId = null;
        if (oldCorrectOptionId) {
          const oldCorrectOptionIndex = oldOptions.findIndex(o => o.id === oldCorrectOptionId);
          if (oldCorrectOptionIndex !== -1) {
            newCorrectOptionId = newOptions[oldCorrectOptionIndex].id;
          }
        }

        return { ...q, id: newQuestionId, options: newOptions, correctOptionId: newCorrectOptionId };
      });
    }

    const newComponents = [...components];
    newComponents.splice(componentIndex + 1, 0, newComponent);

    setEditableProject(prev => ({ ...prev, components: newComponents }));
    setSaveStatus('saving');
  };

  const handleQuizContentChange = (componentId: string, newContent: QuizContent) => {
    setEditableProject(prev => ({
      ...prev,
      components: prev.components?.map(c =>
        c.id === componentId ? { ...c, content: newContent } : c
      ) || []
    }));
    setSaveStatus('saving');
  };

  const startComponentDelete = (componentId: string) => {
    // If another undo is pending, finalize it before starting a new one.
    if (recentlyDeletedComponent) {
      clearTimeout(recentlyDeletedComponent.timeoutId);
    }

    const components = editableProject.components || [];
    const componentIndex = components.findIndex(c => c.id === componentId);
    if (componentIndex === -1) return;

    const componentToDelete = components[componentIndex];
    
    const newComponents = components.filter(c => c.id !== componentId);
    setEditableProject(prev => ({ ...prev, components: newComponents }));
    setSaveStatus('saving');

    const timeoutId = setTimeout(() => {
      setRecentlyDeletedComponent(null); // Clear undo state after timeout
    }, 7000); // 7 seconds to undo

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

  // Efect pentru auto-salvare cu debounce
  useEffect(() => {
    // Nu salvăm dacă o imagine se încarcă, pentru a evita conflicte
    if (saveStatus !== 'saving' || isUploading) {
      return;
    }
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(async () => {
      const haveMetadataChanged = editableProject.title !== project.title || editableProject.description !== project.description;
      const haveComponentsChanged = JSON.stringify(editableProject.components) !== JSON.stringify(project.components);
      const haveCoverChanged = editableProject.coverImageUrl !== project.coverImageUrl;

      if (project.id && (haveMetadataChanged || haveComponentsChanged || haveCoverChanged)) {
        const { title, description, components } = editableProject;
        try {
          await updateProject(project.id, { title, description, components, coverImageUrl: editableProject.coverImageUrl });
          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (error) {
          setSaveStatus('error');
        }
      } else {
        setSaveStatus('idle'); // Nu s-a schimbat nimic, revenim la idle
      }
    }, 1500); // Așteaptă 1.5s după ultima modificare

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [editableProject, project, updateProject, saveStatus, isUploading]);

  const renderSaveStatus = () => {
    switch (saveStatus) {
      case 'saving': return <span className="text-xs text-stone-500 animate-pulse">Saving...</span>;
      case 'saved': return <span className="text-xs text-green-600">Saved</span>;
      case 'error': return <span className="text-xs text-red-600">Error saving</span>;
      default: return <span className="text-xs text-stone-500 h-4"></span>; // Placeholder
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-stone-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveView('dashboard')} className="text-stone-500 hover:text-stone-800 transition-colors" aria-label="Back to Dashboard"><ChevronLeft size={24}/></button>
          <input type="text" name="title" value={editableProject.title} onChange={handleInputChange} className="text-2xl font-bold text-stone-800 bg-transparent focus:outline-none focus:ring-0 border-none p-0 w-full" placeholder="Project Title"/>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-24 text-right">{renderSaveStatus()}</div>
          <label htmlFor="status-select" className="text-sm font-medium text-stone-600">Status:</label>
          <select id="status-select" value={project.status} onChange={handleStatusChange} className="p-2 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button
            onClick={() => setActiveView('project-preview')}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-stone-300 text-stone-700 text-sm font-medium rounded-md hover:bg-stone-100 transition-colors"
          >
            <Eye size={16} />
            <span>Preview</span>
          </button>
          <button
            onClick={handleExportToJson}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-stone-300 text-stone-700 text-sm font-medium rounded-md hover:bg-stone-100 transition-colors"
          >
            <Download size={16} />
            <span>Export</span>
          </button>
          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors shadow-sm"
          >
            <Send size={16} />
            <span>Publish to Showcase</span>
          </button>
        </div>
      </header>

      {isGalleryOpen && (
        <ImageGalleryModal project={project} onClose={() => setIsGalleryOpen(false)} onImageSelect={handleSelectImage} />
      )}

      {isPublishModalOpen && (
        <PublishTemplateModal project={editableProject} onClose={() => setIsPublishModalOpen(false)} />
      )}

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
                    <div className="w-4/5 bg-purple-200 rounded-full h-2.5 mt-2">
                      <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-sm text-purple-600 mt-1">{Math.round(progress)}%</p>
                  </div>
                )}
                {editableProject.coverImageUrl ? (
                  <img src={editableProject.coverImageUrl} alt={editableProject.title} className="object-cover w-full h-full" />
                ) : (
                  <div className="text-center text-stone-500 p-4">
                    <ImageIcon size={48} className="mx-auto text-stone-400" />
                    <p className="mt-2 text-sm">No cover image.</p>
                  </div>
                )}
                {!isUploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center group">
                    <button onClick={handleUploadClick} className="flex items-center gap-2 px-4 py-2 bg-white text-stone-800 text-sm font-medium rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <UploadCloud size={16} />
                      Change Image
                    </button>
                  </div>
                )}
              </div>
              {uploadError && <p className="text-red-600 text-sm mt-1">Upload failed: {uploadError.message}</p>}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" accept="image/png, image/jpeg, image/webp" />
            
            <div className="flex justify-between items-center mt-6 mb-4">
              <h3 className="text-lg font-semibold text-stone-700">Workshop Content</h3>
              <button onClick={handleAddComponent} className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors">
                <Plus size={16} />
                Add Component
              </button>
            </div>
            
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="workshop-components">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                    {editableProject.components?.map((component, index) => (
                      <Draggable key={component.id} draggableId={component.id} index={index} type="component">
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`bg-stone-50 rounded-lg border transition-shadow ${snapshot.isDragging ? 'shadow-lg border-purple-400' : 'shadow-sm border-stone-200'}`}
                          >
                            <div className="p-4 flex items-center border-b border-stone-200">
                              <div {...provided.dragHandleProps} className="text-stone-400 hover:text-stone-600 pr-2 cursor-grab active:cursor-grabbing"><GripVertical size={20} /></div>
                              <div className="flex-grow space-y-1 mr-4">
                                <input
                                  type="text"
                                  value={component.title}
                                  onChange={(e) => handleComponentChange(component.id, 'title', e.target.value)}
                                  className="font-medium text-stone-800 bg-transparent focus:outline-none focus:ring-0 border-b border-transparent hover:border-stone-300 focus:border-purple-500 w-full text-sm p-0 leading-tight"
                                />
                                <select
                                  value={component.type}
                                  onChange={(e) => handleComponentChange(component.id, 'type', e.target.value)}
                                  className="text-xs text-stone-500 bg-transparent focus:outline-none focus:ring-0 border-none p-0 appearance-none w-full"
                                >
                                  {AVAILABLE_COMPONENT_TYPES.map(type => (
                                    <option key={type.id} value={type.id}>{type.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex items-center gap-3 ml-auto flex-shrink-0">
                                <button onClick={() => handleDuplicateComponent(component.id)} className="text-stone-400 hover:text-purple-600 transition-colors" aria-label="Duplicate component">
                                  <Copy size={16} />
                                </button>
                                <button onClick={() => startComponentDelete(component.id)} className="text-stone-400 hover:text-red-600 transition-colors" aria-label="Delete component">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                            {component.type === 'TextSection' && <TextSectionEditor component={component} onContentChange={handleComponentContentChange} />}
                            {component.type === 'Image' && (
                                <ImageComponentEditor component={component} onSelectImage={() => { setEditingImageComponentId(component.id); setIsGalleryOpen(true); }} />
                            )}
                            {component.type === 'Quiz' && <QuizEditor component={component} onQuizChange={handleQuizContentChange} />}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
            <div className="mt-4 p-4 border-2 border-dashed border-stone-200 rounded-lg text-center text-stone-400">
              <p>{editableProject.components?.length > 0 ? 'Drag components to reorder' : 'Add a component to get started'}</p>
            </div>
        </div>
      </main>
      {recentlyDeletedComponent && (
        <div className="fixed bottom-6 right-6 bg-stone-900 text-white py-3 px-5 rounded-lg shadow-2xl flex items-center gap-6 z-20 animate-fade-in-up">
          <span>Component "<strong>{recentlyDeletedComponent.component.title}</strong>" deleted.</span>
          <button 
            onClick={handleUndoDelete} 
            className="font-semibold text-purple-400 hover:text-purple-300 transition-colors underline"
          >Undo</button>
        </div>
      )}
    </div>
  );
};