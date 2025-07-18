/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { Project } from '../types';
import { ChevronLeft, Upload } from 'lucide-react';

export const CreateProjectView: React.FC = () => {
  const { createProject, setActiveView, setErrorMessage, setInfoMessage } = useAppContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage("Project title is required.");
      return;
    }
    try {
      await createProject({ title, description });
      // Contextul va gestiona navigarea sau feedback-ul
    } catch (error) {
      // Eroarea este deja gestionată de context
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== 'string') {
          throw new Error("Failed to read file content.");
        }
        const importedData = JSON.parse(text);

        // Validare de bază a formatului JSON
        if (!importedData.title || !Array.isArray(importedData.components)) {
          throw new Error("Invalid project JSON format. Missing 'title' or 'components'.");
        }

        // Eliminăm câmpurile care ar trebui generate de backend pentru a evita conflicte
        const { id, createdDate, updatedDate, ownerId, status, ...projectDataToImport } = importedData;

        await createProject(projectDataToImport);
        setInfoMessage(`Project "${projectDataToImport.title}" imported successfully!`);

      } catch (error: any) {
        console.error("Import failed:", error);
        setErrorMessage(`Import failed: ${error.message}`);
      }
    };
    reader.onerror = () => {
      setErrorMessage("Failed to read the selected file.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      <header className="flex items-center p-4 border-b border-stone-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveView('dashboard')} className="text-stone-500 hover:text-stone-800 transition-colors" aria-label="Back to Dashboard"><ChevronLeft size={24}/></button>
          <h2 className="text-2xl font-bold text-stone-800">Create New Project</h2>
        </div>
      </header>
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="bg-white p-8 rounded-lg shadow-sm">
            <h3 className="text-xl font-semibold text-stone-700 border-b pb-3">Start from Scratch</h3>
            <form onSubmit={handleCreateProject} className="mt-6 space-y-4">
              <div><label htmlFor="title" className="block text-sm font-medium text-stone-600">Project Title</label><input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 form-input w-full" required /></div>
              <div><label htmlFor="description" className="block text-sm font-medium text-stone-600">Description (Optional)</label><textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 form-input w-full"></textarea></div>
              <div className="text-right"><button type="submit" className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 transition-colors">Create Project</button></div>
            </form>
          </div>

          <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-300"></div></div><div className="relative flex justify-center"><span className="bg-stone-100 px-2 text-sm text-stone-500">Or</span></div></div>

          <div className="bg-white p-8 rounded-lg shadow-sm text-center">
            <h3 className="text-xl font-semibold text-stone-700">Import from File</h3>
            <p className="mt-2 text-sm text-stone-500">Have a project file? Import it here to continue your work.</p>
            <div className="mt-6">
              <button onClick={handleImportClick} className="inline-flex items-center gap-2 px-6 py-2 bg-white border border-stone-300 text-stone-700 font-semibold rounded-md hover:bg-stone-100 transition-colors"><Upload size={16} />Import Project (.json)</button>
              <input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" accept="application/json" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};