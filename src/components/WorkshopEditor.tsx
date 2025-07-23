/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { getFunctions, httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { Project } from '../../types';
import { EtsyListingManager } from './EtsyListingManager';
import { Edit3, ShoppingCart, Loader2, Inbox, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.tsx';

// Inițializăm Firebase Functions
const functions = getFunctions();

// Definim funcția apelabilă.
const markProjectForTuning = httpsCallable<
  { projectId: string; originalPrompt: string },
  { success: boolean; message: string }
>(functions, 'sparky-tuner-markForTuning');

interface WorkshopEditorProps {
  isParsing?: boolean;
}

export function WorkshopEditor({ isParsing = false }: WorkshopEditorProps) {
  const [activeTab, setActiveTab] = useState<'workshop' | 'etsy'>('workshop');
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getUserProjects } = useAuth();
  const [isMarking, setIsMarking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const loadProjects = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const projects = await getUserProjects();
        setAllProjects(projects);
        if (projects.length > 0) {
          // The projects are ordered by creationDate desc, so the first one is the most recent.
          setCurrentProject(projects[0]);
        } else {
          // No projects found for the user.
          setCurrentProject(null);
        }
      } catch (err) {
        console.error("Error loading user projects:", err);
        setError("Could not load projects. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProjects();
  }, [getUserProjects]);

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedProjectId = e.target.value;
    const selectedProject = allProjects.find(p => p.id === selectedProjectId) || null;
    setCurrentProject(selectedProject);
  };

  const handleMarkForTuning = async () => {
    if (!currentProject?.id || !currentProject.originalPrompt) {
      setFeedback({ type: 'error', message: 'ID-ul proiectului sau prompt-ul original lipsesc.' });
      return;
    }

    setIsMarking(true);
    setFeedback(null);

    try {
      const result: HttpsCallableResult<{ success: boolean; message: string }> = await markProjectForTuning({
        projectId: currentProject.id,
        originalPrompt: currentProject.originalPrompt,
      });

      if (result.data.success) {
        setFeedback({ type: 'success', message: result.data.message });
      } else {
        setFeedback({ type: 'error', message: result.data.message || 'A apărut o eroare necunoscută.' });
      }
    } catch (error: any) {
      console.error("Eroare la marcarea proiectului pentru antrenament:", error);
      setFeedback({ type: 'error', message: error.message || 'Marcarea pentru antrenament a eșuat.' });
    } finally {
      setIsMarking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-purple-500" size={32} />
      </div>
    );
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  if (isParsing) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <Loader2 size={48} className="mx-auto animate-spin text-purple-600" />
          <p className="mt-4 text-lg">Unpacking new blueprint...</p>
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="p-8 text-center text-gray-500">
        <Inbox size={48} className="mx-auto mb-4" />
        <h3 className="text-xl font-semibold">No projects yet</h3>
        <p>Create your first project to get started.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg shadow-sm">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
          Project Editor
        </h2>
        {allProjects.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="project-selector" className="text-sm font-medium text-gray-700 dark:text-gray-300 shrink-0">
              Editing Project:
            </label>
            <select
              id="project-selector"
              value={currentProject?.id || ''}
              onChange={handleProjectChange}
              className="form-select block w-full md:w-auto pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              {allProjects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          <button onClick={() => setActiveTab('workshop')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'workshop' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            <Edit3 size={16} /> Workshop
          </button>
          <button onClick={() => setActiveTab('etsy')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'etsy' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            <ShoppingCart size={16} /> Etsy Listing
          </button>
        </nav>
      </div>

      <div>
        {activeTab === 'workshop' && (
          <div>
            <p className="text-gray-600 dark:text-gray-400 mb-8">This is the main workshop area. Use the tabs to switch between the project editor and the Etsy listing manager.</p>
            
            <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200">Quality & AI Training</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                If this project is a high-quality example, mark it to be included in Sparky's next training session.
              </p>
              <button
                onClick={handleMarkForTuning}
                disabled={isMarking}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isMarking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Star className="mr-2 h-4 w-4" />}
                {isMarking ? 'Marking...' : 'Mark for Training'}
              </button>

              {feedback && <p className={`mt-4 text-sm font-medium ${feedback.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>{feedback.message}</p>}
            </div>
          </div>
        )}

        {activeTab === 'etsy' && (
          <EtsyListingManager project={currentProject} />
        )}
      </div>
    </div>
  );
}
