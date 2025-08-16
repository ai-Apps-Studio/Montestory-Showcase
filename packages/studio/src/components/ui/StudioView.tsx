/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { SparkyPlayground } from './SparkyPlayground';
import { WorkshopEditor } from './WorkshopEditor';
import { Project } from '../../types';
import { useAuth } from '@/contexts/AuthContext';
import { useAppState } from '@/contexts/AppContext';
import toast from 'react-hot-toast';

const functions = getFunctions();
const createProjectCallable = httpsCallable<
  { blueprintText: string; originalPrompt: string; workspaceId: string },
  Project
>(functions, 'createProject');

export function StudioView() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const { activeWorkspace } = useAppState();

  const handleBlueprintGenerated = useCallback(async (blueprintText: string, originalPrompt: string) => {
    if (!activeWorkspace) {
      toast.error("No active workspace selected. Please select or create one.");
      return;
    }
    setIsParsing(true);
    try {
      const result = await createProjectCallable({ blueprintText, originalPrompt, workspaceId: activeWorkspace.id });
      const newProject = result.data;
      setActiveProject(newProject);
      toast.success("Project created successfully from blueprint!");
    } catch (err: any) {
      console.error("Failed to create project from blueprint:", err);
      toast.error(err.message || "Could not save the generated project.");
    } finally {
      setIsParsing(false);
    }
  }, [activeWorkspace]);

  return (
    <div className="flex flex-col md:flex-row h-full bg-stone-50 dark:bg-stone-950">
      <div className="w-full md:w-1/3 lg:w-1/4 p-4 border-r border-stone-200 dark:border-stone-800 overflow-y-auto"><SparkyPlayground onBlueprintGenerated={handleBlueprintGenerated} /></div>
      <div className="w-full md:w-2/3 lg:w-3/4 p-6 overflow-y-auto"><WorkshopEditor project={activeProject} isParsing={isParsing} /></div>
    </div>
  );
}
