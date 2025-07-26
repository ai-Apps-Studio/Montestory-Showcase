/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project } from '../../types';
import { Loader2, Sparkles, AlertTriangle } from 'lucide-react';

interface WorkshopEditorProps {
  project: Project | null;
  isParsing: boolean;
  error: string | null;
}

export function WorkshopEditor({ project, isParsing, error }: WorkshopEditorProps) {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800">
        <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-red-700 dark:text-red-300">An Error Occurred</h3>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (isParsing) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-stone-50 dark:bg-stone-800/50 rounded-lg">
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
        <h3 className="text-lg font-semibold text-purple-700 dark:text-purple-300">Sparky is building your project...</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">This might take a moment.</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-stone-50 dark:bg-stone-800/50 rounded-lg">
        <Sparkles className="h-12 w-12 text-purple-400 mb-4" />
        <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-300">Welcome to the Gemini Canvas</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">Describe your project in the playground to get started.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-stone-800 dark:text-white mb-4">{project.title}</h2>
      <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-md"><pre className="text-xs whitespace-pre-wrap"><code>{JSON.stringify(project, null, 2)}</code></pre></div>
    </div>
  );
}
