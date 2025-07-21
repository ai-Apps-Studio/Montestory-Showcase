/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import type { Project } from '../../types';
import { Loader2, Save, Sparkles, ArrowLeft } from 'lucide-react';

// This type defines which fields of the project are editable in this component.
type EditableProject = Pick<Project, 'guideTitle' | 'guideIntroduction' | 'originalPrompt'>;

interface WorkshopEditorProps {
  project: Project | null;
  isLoading: boolean;
  isSaving: boolean;
  onSave: (updatedData: EditableProject) => void;
  onMarkForTuning: () => void;
  onBack: () => void;
}

/**
 * A "pure" presentational component for editing a workshop/project.
 * It is responsible only for rendering the UI and delegating actions
 * to the container via props.
 */
export const WorkshopEditor: React.FC<WorkshopEditorProps> = ({
  project,
  isLoading,
  isSaving,
  onSave,
  onMarkForTuning,
  onBack,
}) => {
  const [editorData, setEditorData] = useState<EditableProject>({
    guideTitle: '',
    guideIntroduction: '',
    originalPrompt: '',
  });

  // When the project data from props changes (e.g., after being loaded),
  // update the internal state of the form.
  useEffect(() => {
    if (project) {
      setEditorData({
        guideTitle: project.guideTitle || '',
        guideIntroduction: project.guideIntroduction || '',
        originalPrompt: project.originalPrompt || '',
      });
    }
  }, [project]);

  const handleFieldChange = (field: keyof EditableProject, value: string) => {
    setEditorData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(editorData);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full p-8">
        <Loader2 size={32} className="animate-spin text-purple-600" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center p-8">
        <h2 className="text-xl font-semibold text-slate-700">Project Not Found</h2>
        <p className="text-slate-500">Please select a project from the list.</p>
        <button onClick={onBack} className="mt-4 btn-secondary-outline">Go Back</button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
      <header className="flex justify-between items-center mb-6">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-purple-700 font-medium">
          <ArrowLeft size={20} />
          Back to Projects
        </button>
        <div className="flex items-center gap-4">
          <button
            onClick={onMarkForTuning}
            className="btn-secondary-outline flex items-center gap-2"
            title="Mark this project's content as a high-quality example for AI fine-tuning"
          >
            <Sparkles size={18} />
            Mark for Tuning
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary flex justify-center items-center gap-2 w-32"
          >
            {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18} />}
            <span>Save</span>
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg border border-slate-200 space-y-6">
        <div>
          <label htmlFor="workshop-title" className="block text-sm font-medium text-slate-700 mb-1">
            Workshop Title
          </label>
          <input
            id="workshop-title"
            type="text"
            value={editorData.guideTitle}
            onChange={(e) => handleFieldChange('guideTitle', e.target.value)}
            className="form-input text-2xl font-bold p-2"
            placeholder="Enter a title for your workshop"
          />
        </div>

        <div>
          <label htmlFor="workshop-intro" className="block text-sm font-medium text-slate-700 mb-1">
            Introduction
          </label>
          <textarea
            id="workshop-intro"
            value={editorData.guideIntroduction}
            onChange={(e) => handleFieldChange('guideIntroduction', e.target.value)}
            className="form-textarea mt-1 block w-full"
            rows={6}
            placeholder="Welcome your students and introduce the topic..."
          />
        </div>
      </div>
    </div>
  );
};