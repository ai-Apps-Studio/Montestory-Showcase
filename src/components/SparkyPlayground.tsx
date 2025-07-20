/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';

// Inițializați funcțiile Firebase. Asigurați-vă că aveți un fișier de configurare.
const functions = getFunctions();
const askSparky = httpsCallable<{ prompt: string }, { text: string }>(functions, 'generateContent');

interface SparkyPlaygroundProps {
  onBlueprintGenerated: (blueprintText: string, originalPrompt: string) => void;
}

export function SparkyPlayground({ onBlueprintGenerated }: SparkyPlaygroundProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await askSparky({ prompt });
      // Trimitem blueprint-ul și prompt-ul original către componenta părinte
      onBlueprintGenerated(result.data.text, prompt);
    } catch (err: any) {
      console.error("Error calling 'askSparky' function:", err);
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Sparky Super-Creator Playground</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your prompt here..."
          rows={5}
          className="p-2 border rounded-md"
        />
        <button type="submit" disabled={isLoading} className="bg-purple-600 text-white p-2 rounded-md hover:bg-purple-700 disabled:bg-gray-400">
          {isLoading ? 'Thinking...' : 'Ask Sparky'}
        </button>
      </form>
      {error && <p className="mt-4 text-red-600">Error: {error}</p>}
    </div>
  );
}