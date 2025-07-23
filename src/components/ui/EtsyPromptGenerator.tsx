/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project } from '../../types';

interface EtsyPromptGeneratorProps {
  project: Project;
}

export function EtsyPromptGenerator({ project }: EtsyPromptGeneratorProps) {
  // This is a placeholder for the actual prompt generation logic.
  // It will likely contain a text area and a button to trigger an AI call.
  return (
    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
      <p className="text-sm text-slate-600 dark:text-slate-400">Etsy Content Generator (Placeholder for project: {project.title})</p>
    </div>
  );
}