/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Loader2, FilePlus2 } from 'lucide-react';

interface CreateProjectProps {
  isLoading: boolean;
  onCreate: (title: string, originalPrompt: string) => void;
  onCancel: () => void;
}

/**
 * A "pure" presentational component for the project creation form.
 * It is responsible only for rendering the UI and delegating actions
 * to the container via props.
 */
export const CreateProject: React.FC<CreateProjectProps> = ({ isLoading, onCreate, onCancel }) => {
  const [title, setTitle] = useState('');
  const [originalPrompt, setOriginalPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      // Basic validation, could be expanded
      alert('Please enter a project title.');
      return;
    }
    onCreate(title, originalPrompt);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg border border-slate-200">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-purple-700">Create a New Project</h1>
          <p className="text-slate-500 mt-1">Start with a title and an initial idea or prompt.</p>
        </header>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="project-title" className="block text-sm font-medium text-slate-700">
              Project Title
            </label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input mt-1 block w-full"
              placeholder="e.g., Safari Adventure Workshop"
              required
            />
          </div>
          <div>
            <label htmlFor="original-prompt" className="block text-sm font-medium text-slate-700">
              Initial Prompt (Optional)
            </label>
            <textarea
              id="original-prompt"
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
              className="form-textarea mt-1 block w-full"
              rows={4}
              placeholder="e.g., A story about a friendly lion who learns to share."
            />
          </div>
          <div className="flex justify-end items-center gap-4 pt-4 border-t border-slate-200">
            <button type="button" onClick={onCancel} className="btn-secondary-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex justify-center items-center gap-2 w-32"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <FilePlus2 size={18} />}
              <span>Create</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};