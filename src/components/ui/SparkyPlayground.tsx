v20.2.3/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface SparkyPlaygroundProps {
  onBlueprintGenerated: (blueprintText: string, originalPrompt: string) => void;
}

export function SparkyPlayground({ onBlueprintGenerated }: SparkyPlaygroundProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    // În aplicația reală, aici s-ar face un apel către funcția `askSparky`.
    // Pentru acest exemplu, vom simula un răspuns după 2 secunde.
    setTimeout(() => {
      const mockBlueprint = JSON.stringify({ title: `Proiect bazat pe: ${prompt}` }, null, 2);
      onBlueprintGenerated(mockBlueprint, prompt);
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full p-2">
      <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Sparky Playground</h2>
      <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the educational resource you want to create..."
          className="flex-grow w-full p-2 border rounded-md input-style mb-4"
          rows={10}
        />
        <button type="submit" disabled={isLoading || !prompt.trim()} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Generate Blueprint
        </button>
      </form>
    </div>
  );
}