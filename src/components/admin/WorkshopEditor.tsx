/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Project } from '../../types';
import { EtsyListingManager } from './EtsyListingManager';
import { Edit3, ShoppingCart } from 'lucide-react';

// This is a placeholder component. In a real app, you would likely
// pass the current project as a prop.
export function WorkshopEditor() {
  const [activeTab, setActiveTab] = useState<'workshop' | 'etsy'>('workshop');

  // Placeholder project data
  const currentProject: Project = {
    id: 'proj_123_abc',
    title: 'My Awesome Digital Product',
    // The rest of the project data would be here
    creationDate: new Date().toISOString(),
    updatedDate: new Date().toISOString(),
    status: 'draft',
    productType: 'flashcards',
    configData: {},
    categoryIds: [],
    tagIds: [],
    userId: 'user_placeholder',
    workspaceId: 'ws_placeholder',
  };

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