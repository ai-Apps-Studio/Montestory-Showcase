/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProjectToolbar } from '../ui/ProjectToolbar';
import { PublishTemplateModal } from '../modals/PublishTemplateModal';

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