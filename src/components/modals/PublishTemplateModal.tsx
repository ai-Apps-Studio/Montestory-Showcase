/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, UploadCloud, Loader2 } from 'lucide-react';

interface PublishTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (templateData: { name: string; description: string; category: string; }) => Promise<void>;
  projectName: string;
}

export const PublishTemplateModal: React.FC<PublishTemplateModalProps> = ({
  isOpen,
  onClose,
  onPublish,
  projectName,
}) => {
  const [name, setName] = useState(projectName);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    try {
      await onPublish({ name, description, category });
      onClose();
    } catch (error) {
      console.error("Failed to publish template", error);
      // Într-o aplicație reală, am afișa un mesaj de eroare utilizatorului
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative m-4 w-full max-w-lg rounded-lg bg-white shadow-2xl dark:bg-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-stone-200 p-4 dark:border-stone-700">
          <h2 className="text-xl font-semibold text-stone-800 dark:text-stone-100">Publish as Template</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-700 dark:hover:text-stone-100"
          >
            <X className="h-6 w-6" />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-6">
            <div>
              <label htmlFor="template-name" className="block text-sm font-medium text-stone-700 dark:text-stone-300">Template Name</label>
              <input type="text" id="template-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full rounded-md border-stone-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-stone-600 dark:bg-stone-700 dark:text-white" required />
            </div>
            <div>
              <label htmlFor="template-description" className="block text-sm font-medium text-stone-700 dark:text-stone-300">Description</label>
              <textarea id="template-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-stone-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-stone-600 dark:bg-stone-700 dark:text-white" placeholder="A brief description of what this template does." required />
            </div>
             <div>
              <label htmlFor="template-category" className="block text-sm font-medium text-stone-700 dark:text-stone-300">Category</label>
              <input type="text" id="template-category" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 block w-full rounded-md border-stone-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-stone-600 dark:bg-stone-700 dark:text-white" placeholder="e.g., Educational, Marketing, Fun" required />
            </div>
          </div>

          <footer className="flex justify-end space-x-3 border-t border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-800/50">
            <button type="button" onClick={onClose} className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:border-stone-600 dark:bg-stone-700 dark:text-stone-200 dark:hover:bg-stone-600">
              Cancel
            </button>
            <button type="submit" disabled={isPublishing} className="inline-flex items-center gap-2 rounded-md border border-transparent bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-purple-400">
              {isPublishing ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
              {isPublishing ? 'Publishing...' : 'Publish Template'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};