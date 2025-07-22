/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Template } from '../../types';
import { Loader2, Star, Download, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * A sub-component for displaying a single template card in the showcase.
 */
const TemplateCard: React.FC<{ template: Template }> = ({ template }) => {
  const handleUseTemplate = () => {
    // In a future step, this will copy the template as a new project for the user.
    toast.success(`Using template: "${template.guideTitle}"`);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-stone-200 dark:border-gray-700 p-4 flex flex-col justify-between transition-transform hover:scale-105 duration-300">
      <div>
        <h3 className="font-bold text-lg text-purple-700 dark:text-purple-400">{template.guideTitle}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">by {template.creatorName}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-3 h-[60px]">
          {template.guideIntroduction || 'No description available.'}
        </p>
      </div>
      <div className="mt-4 pt-3 border-t border-stone-200 dark:border-gray-600 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <Star size={14} className="text-yellow-500" />
          <span>{template.averageRating?.toFixed(1) || 'N/A'}</span>
        </div>
        <div className="flex items-center gap-1">
          <Download size={14} />
          <span>{template.numberOfUses || 0} uses</span>
        </div>
        <button
          onClick={handleUseTemplate}
          className="px-3 py-1 bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 rounded-full hover:bg-purple-200 dark:hover:bg-purple-800 font-semibold"
        >
          Use
        </button>
      </div>
    </div>
  );
};

/**
 * The main container component that fetches and displays the showcase templates.
 */
export function ShowcaseContainer() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getShowcaseTemplates } = useAuth();

  useEffect(() => {
    const fetchTemplates = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedTemplates = await getShowcaseTemplates();
        setTemplates(fetchedTemplates);
      } catch (err) {
        console.error("Failed to fetch showcase templates:", err);
        setError("Could not load the community showcase. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTemplates();
  }, [getShowcaseTemplates]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-stone-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Sparky Showcase</h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
          Discover and use templates created by our amazing community.
        </p>
        <div className="mt-8">
          {isLoading && <div className="flex justify-center items-center h-64"><Loader2 size={48} className="animate-spin text-purple-600" /></div>}
          {error && <div className="flex flex-col items-center justify-center h-64 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-4 rounded-lg"><AlertTriangle size={48} className="mb-4" /><p className="font-semibold">An error occurred</p><p>{error}</p></div>}
          {!isLoading && !error && templates.length === 0 && <div className="text-center h-64 flex flex-col justify-center items-center text-gray-500 dark:text-gray-400"><p className="font-semibold">The Showcase is Empty</p><p>No community templates have been approved yet. Check back soon!</p></div>}
          {!isLoading && !error && templates.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => <TemplateCard key={template.id} template={template} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}