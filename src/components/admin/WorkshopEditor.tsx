/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ExportModal } from '../modals/ExportModal';
import { Upload } from 'lucide-react';

// This interface should be moved to a shared types file later
interface Project {
  id: string;
  title: string;
  description?: string;
  finalProductUrl?: string;
}

// This is a placeholder component. In a real app, you would likely
// pass the current project as a prop.
export function WorkshopEditor() {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Placeholder project data
  const currentProject: Project = {
    id: 'proj_123_abc',
    title: 'My Awesome Digital Product',
    description: 'This is a detailed description of my product, ready for Etsy. It includes keywords and formatting.',
    finalProductUrl: '/path/to/product.pdf', // This would come from Firestore
  };

  return (
    <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Workshop: {currentProject.title}</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">This is where the main content creation and editing for the project would happen.</p>
      <div className="flex justify-end">
        <button onClick={() => setIsExportModalOpen(true)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md inline-flex items-center gap-2">
          <Upload size={18} />
          Export for Listing
        </button>
      </div>

      {isExportModalOpen && <ExportModal project={currentProject} onClose={() => setIsExportModalOpen(false)} />}
    </div>
  );
}