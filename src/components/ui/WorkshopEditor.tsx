/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { Project } from '../../types';
import { EtsyListingManager } from './EtsyListingManager';
import { Edit3, ShoppingCart, Loader2, Inbox, Star } from 'lucide-react';

// Inițializăm Firebase Functions
const functions = getFunctions();

// Definim funcția apelabilă.
const markProjectForTuning = httpsCallable<
  { projectId: string; originalPrompt: string },
  { success: boolean; message: string }
>(functions, 'sparky-tuner-markForTuning');

interface WorkshopEditorProps {
  project: Project | null;
  isParsing?: boolean;
}

export function WorkshopEditor({ project, isParsing = false }: WorkshopEditorProps) {
  const [activeTab, setActiveTab] = useState<'workshop' | 'etsy'>('workshop');
  const [isMarking, setIsMarking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleMarkForTuning = async () => {
    if (!project?.id || !project.originalPrompt) {
      setFeedback({ type: 'error', message: 'Project ID or original prompt is missing.' });
      return;
    }
    setIsMarking(true);
    setFeedback(null);

    try {
      const result: HttpsCallableResult<{ success: boolean; message: string }> = await markProjectForTuning({
        projectId: project.id,
        originalPrompt: project.originalPrompt,
      });

      if (result.data.success) {
        setFeedback({ type: 'success', message: result.data.message });
      } else {
        setFeedback({ type: 'error', message: result.data.message || 'An unknown error occurred.' });
      }
    } catch (error: any) {
      console.error("Error marking project for tuning:", error);
      setFeedback({ type: 'error', message: error.message || 'Failed to mark for tuning.' });
    } finally {
      setIsMarking(false);
    }
  };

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

  if (!project) {
    return (
      <div className="p-8 text-center text-gray-500">
        <Inbox size={48} className="mx-auto mb-4" />
        <h3 className="text-xl font-semibold">No active project</h3>
        <p>Generate a project from the playground to start editing.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg shadow-sm h-full">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200" title={`Project ID: ${project.id}`}>
          {project.title || 'Project Editor'}
        </h2>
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
          <EtsyListingManager project={project} />
        )}
      </div>
    </div>
  );
}
