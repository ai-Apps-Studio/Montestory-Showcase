/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Template } from 'packages/studio/src/types';
import { Loader2, AlertCircle, LayoutGrid, Sparkles } from 'lucide-react';
import { useTemplates } from '@/hooks/useTemplates';

interface TemplateListProps {
  onTemplateSelect: (template: Template) => void;
}

export function TemplateList({ onTemplateSelect }: TemplateListProps) {
  const { templates, isLoading, error } = useTemplates();

  if (isLoading) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-2 text-sm text-red-600 flex items-center gap-2">
        <AlertCircle size={16} /> Failed to load templates.
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-stone-700 dark:text-stone-200">
        <LayoutGrid size={20} />
        Start from a Template
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onTemplateSelect(template)}
            className="group flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-4 text-left transition-all hover:border-purple-400 hover:shadow-lg dark:border-stone-700 dark:bg-stone-800 dark:hover:border-purple-500"
          >
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-stone-800 dark:text-stone-100">
                <Sparkles size={16} className="text-purple-500" />
                {template.title}
              </h3>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                by {template.creatorName || 'Sparky Studio'}
              </p>
            </div>
            <p className="mt-4 text-xs text-stone-400 dark:text-stone-500">
              Used {template.numberOfUses || 0} times
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}