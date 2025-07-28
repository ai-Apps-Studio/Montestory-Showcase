/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Save, Upload, Share2, Trash2, Loader2 } from 'lucide-react';
import { PublishTemplateModal } from '../modals/PublishTemplateModal';

// --- ProjectToolbar Component ---
// NOTE: This component was moved here from a separate file (ui/ProjectToolbar.tsx)
// to resolve a persistent build error related to module resolution.
interface ProjectToolbarProps {
  onSave: () => void;
  onPublish: () => void;
  onExport: () => void;
  onDelete: () => void;
  isSaving?: boolean;
}

const ProjectToolbar: React.FC<ProjectToolbarProps> = ({
  onSave,
  onPublish,
  onExport,
  onDelete,
  isSaving = false,
}) => {
  return (
    <div className="flex items-center space-x-2 rounded-lg bg-white p-2 shadow-md dark:bg-stone-800">
      <button
        onClick={onSave}
        disabled={isSaving}
        className="flex items-center gap-2 rounded-md bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-purple-400"
      >
        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {isSaving ? 'Saving...' : 'Save'}
      </button>
      <button onClick={onPublish} className="flex items-center gap-2 rounded-md bg-green-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-600">
        <Upload size={16} /> Publish
      </button>
      <button onClick={onExport} className="flex items-center gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600">
        <Share2 size={16} /> Export
      </button>
      <div className="flex-grow" />
      <button onClick={onDelete} className="flex items-center gap-2 rounded-md bg-red-100 px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50">
        <Trash2 size={16} />
      </button>
    </div>
  );
};
// --- End of ProjectToolbar Component ---

// Mock data for a project to demonstrate functionality
const mockProject = {
  id: 'proj_editor_1',
  title: 'Interactive Learning Module',
  description: 'A module for teaching basic algebra.',
};

export const EditorView: React.FC = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  const handleSave = () => {
    console.log('Saving project...');
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      console.log('Project saved!');
    }, 1500);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      console.log('Deleting project...');
      // In a real app, you would call a function to delete the project from the database.
    }
  };

  const handleExport = () => {
    console.log('Exporting project...');
    // In a real app, this would trigger a download or an export process.
  };

  const handlePublishTemplate = async (templateData: { name: string; description: string; category: string; }) => {
    console.log('Publishing template with data:', templateData);
    // Simulate an API call to the backend
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('Template published successfully!');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-stone-800 dark:text-stone-100">{mockProject.title}</h1>
          <p className="text-stone-500 dark:text-stone-400">Now in editing mode</p>
        </div>
        <ProjectToolbar onSave={handleSave} onPublish={() => setIsPublishModalOpen(true)} onExport={handleExport} onDelete={handleDelete} isSaving={isSaving} />
      </header>

      <div className="min-h-[60vh] rounded-lg border-2 border-dashed border-stone-300 bg-white p-8 text-center dark:border-stone-600 dark:bg-stone-800/50">
        <h2 className="text-xl font-semibold text-stone-700 dark:text-stone-200">Editor Canvas</h2>
        <p className="mt-2 text-stone-500 dark:text-stone-400">This is where the main content editor for the project will be.</p>
      </div>

      <PublishTemplateModal isOpen={isPublishModalOpen} onClose={() => setIsPublishModalOpen(false)} onPublish={handlePublishTemplate} projectName={mockProject.title} />
    </div>
  );
};