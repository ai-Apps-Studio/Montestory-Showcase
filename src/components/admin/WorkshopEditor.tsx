/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Project } from '../../types';
import { EtsyListingManager } from './EtsyListingManager';
import { Edit3, ShoppingCart, Loader2, Inbox } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.tsx';

// This is a placeholder component. In a real app, you would likely
// pass the current project as a prop.
export function WorkshopEditor() {
  const [activeTab, setActiveTab] = useState<'workshop' | 'etsy'>('workshop');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getUserProjects } = useAuth();

  useEffect(() => {
    const loadMostRecentProject = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const projects = await getUserProjects();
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

    loadMostRecentProject();
  }, [getUserProjects]);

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
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Editing: {currentProject.title}</h2>
            <p className="text-gray-600 dark:text-gray-400">This is where the main content creation and editing for the project would happen.</p>
          </div>
        )}

        {activeTab === 'etsy' && (
          <EtsyListingManager project={currentProject} />
        )}
      </div>
    </div>
  );
}