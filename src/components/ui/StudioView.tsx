/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { SparkyPlayground } from './SparkyPlayground.tsx';
import { WorkshopEditor } from './WorkshopEditor.tsx';
import { Project } from '../../types';
import { PanelLeft } from 'lucide-react';

const functions = getFunctions();
const createProject = httpsCallable<
  { blueprintText: string; originalPrompt: string },
  Project
>(functions, 'createProject');

export function StudioView() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBlueprintGenerated = useCallback(async (blueprintText: string, originalPrompt: string) => {
    setIsParsing(true);
    setError(null);
    try {
      // Pasul 1: Apelăm funcția de backend pentru a salva proiectul în Firestore
      const result = await createProject({ blueprintText, originalPrompt });
      const newProject = result.data;

      // Pasul 2: Actualizăm starea locală cu proiectul complet (inclusiv ID)
      setActiveProject(newProject);
    } catch (err: any) {
      console.error("Failed to create project from blueprint:", err);
      setError(err.message || "Could not save the generated project.");
    } finally {
      setIsParsing(false);
    }
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-full bg-white dark:bg-gray-800">
      {/* Panoul din stânga: Chat-ul cu Sparky */}
      <div className="w-full md:w-1/3 lg:w-1/4 p-4 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
        <SparkyPlayground onBlueprintGenerated={handleBlueprintGenerated} />
      </div>

      {/* Panoul din dreapta: Editorul (Canvas) */}
      <div className="w-full md:w-2/3 lg:w-3/4 p-6 overflow-y-auto">
        {error && <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">{error}</div>}
        
        <WorkshopEditor project={activeProject} isParsing={isParsing} />
      </div>
    </div>
  );
}
