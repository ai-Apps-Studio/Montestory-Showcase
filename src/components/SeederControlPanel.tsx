/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, Database, AlertTriangle } from 'lucide-react';

const functions = getFunctions();
// Definim funcția, prefixând-o cu numele codebase-ului 'sparky-tuner'
const seedDatabase = httpsCallable(functions, 'sparky-tuner-seedGoldenExamples');

export function SeederControlPanel() {
  const { idTokenResult } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const isAdmin = idTokenResult?.claims.admin;

  const handleSeed = async () => {
    // Adăugăm o confirmare pentru a preveni rulările accidentale
    if (!window.confirm("This is a one-time action. Are you sure you want to populate the database with golden examples? This may create duplicate entries if run more than once.")) {
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const result = await seedDatabase();
      setFeedback({ type: 'success', message: (result.data as any).message });
    } catch (error: any) {
      console.error("Error seeding database:", error);
      setFeedback({ type: 'error', message: error.message || 'Database seeding failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAdmin) return null; // Componenta este invizibilă pentru non-admini

  return (
    <div className="p-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg shadow-md">
      <h3 className="text-lg font-bold text-red-800 flex items-center"><AlertTriangle className="mr-2" />One-Time Actions</h3>
      <p className="mt-2 text-sm text-red-700">
        This action will populate the database with the initial set of "golden examples" from the `training_data.jsonl` file.
        It should only be run once.
      </p>
      <button
        onClick={handleSeed}
        disabled={isLoading}
        className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400"
      >
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Database className="mr-2 h-4 w-4" />}
        {isLoading ? 'Seeding...' : 'Seed Golden Examples'}
      </button>
      {feedback && (
        <p className={`mt-4 text-sm font-medium ${feedback.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
          {feedback.message}
        </p>
      )}
    </div>
  );
}