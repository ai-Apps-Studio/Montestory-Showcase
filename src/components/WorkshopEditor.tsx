/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { Project } from '../types'; // Presupunem că acest tip există și are cel puțin 'id' și 'originalPrompt'
import { Loader2, Star } from 'lucide-react';

// Inițializăm Firebase Functions
const functions = getFunctions();

// Definim funcția apelabilă.
// IMPORTANT: Deoarece 'markForTuning' este în codebase-ul 'sparky-tuner',
// numele funcției trebuie prefixat cu numele codebase-ului.
const markProjectForTuning = httpsCallable<
  { projectId: string; originalPrompt: string },
  { success: boolean; message: string }
>(functions, 'sparky-tuner-markForTuning');

interface WorkshopEditorProps {
  project: Project | null;
  isParsing?: boolean;
}

export function WorkshopEditor({ project, isParsing = false }: WorkshopEditorProps) {
  const [isMarking, setIsMarking] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (isParsing) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <Loader2 size={48} className="mx-auto animate-spin text-purple-600" />
          <p className="mt-4 text-lg">Unpacking new blueprint...</p>
        </div>
      </div>
    );
  }

  if (!project) return null; // Nu ar trebui să se întâmple dacă logica din StudioView e corectă, dar e o gardă bună

  const handleMarkForTuning = async () => {
    // O verificare de siguranță. 'originalPrompt' este esențial.
    if (!project.id || !project.originalPrompt) {
      setFeedback({ type: 'error', message: 'ID-ul proiectului sau prompt-ul original lipsesc.' });
      return;
    }

    setIsMarking(true);
    setFeedback(null);

    try {
      const result: HttpsCallableResult<{ success: boolean; message: string }> = await markProjectForTuning({
        projectId: project.id,
        originalPrompt: project.originalPrompt,
      });

      if (result.data.success) {
        setFeedback({ type: 'success', message: result.data.message });
      } else {
        setFeedback({ type: 'error', message: result.data.message || 'A apărut o eroare necunoscută.' });
      }
    } catch (error: any) {
      console.error("Eroare la marcarea proiectului pentru antrenament:", error);
      setFeedback({ type: 'error', message: error.message || 'Marcarea pentru antrenament a eșuat.' });
    } finally {
      setIsMarking(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">{project.guideTitle || 'Workshop Editor'}</h1>
      {/* Aici ar fi restul componentelor editorului... */}

      <div className="mt-8 border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold text-gray-900">Calitate & Antrenament AI</h3>
        <p className="text-sm text-gray-600 mb-4">
          Dacă acest proiect este un exemplu de înaltă calitate, marcați-l pentru a fi inclus în următoarea sesiune de antrenament a lui Sparky.
        </p>
        <button
          onClick={handleMarkForTuning}
          disabled={isMarking}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isMarking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Star className="mr-2 h-4 w-4" />}
          {isMarking ? 'Se marchează...' : 'Marchează pentru Antrenament'}
        </button>

        {feedback && (
          <p className={`mt-4 text-sm font-medium ${feedback.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
            {feedback.message}
          </p>
        )}
      </div>
    </div>
  );
}