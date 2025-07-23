/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { SparkyPlayground } from '../SparkyPlayground';
import { WorkshopEditor } from '@/components/ui/WorkshopEditor';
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
    <div className="flex flex-col md:flex-row h-full bg-white">
      {/* Panoul din stânga: Chat-ul cu Sparky */}
      <div className="w-full md:w-1/3 lg:w-1/4 p-4 border-r border-gray-200 overflow-y-auto">
        <SparkyPlayground onBlueprintGenerated={handleBlueprintGenerated} />
      </div>

      {/* Panoul din dreapta: Editorul (Canvas) */}
      <div className="w-full md:w-2/3 lg:w-3/4 p-6 overflow-y-auto">
        {error && <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">{error}</div>}
        {activeProject || isParsing ? (
          <WorkshopEditor project={activeProject} isParsing={isParsing} />
        ) : (
          <div className="flex items-center justify-center h-full text-center text-gray-400">
            <div className="p-10 border-2 border-dashed rounded-lg">
              <PanelLeft size={48} className="mx-auto" />
              <h2 className="mt-4 text-xl font-semibold text-gray-600">Your Canvas Awaits</h2>
              <p className="mt-2">Generate a project blueprint using the Sparky Playground to see it here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}