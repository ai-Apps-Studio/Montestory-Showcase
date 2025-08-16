/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '../../../../../src/components/ui/Button';
import { Textarea } from './Textarea';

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
    <div className="flex flex-col h-full">
      <h3 className="text-xl font-semibold mb-2 text-stone-800 dark:text-stone-200">Sparky Playground</h3>
      <p className="text-sm text-stone-600 dark:text-stone-400 mb-4">
        Describe the educational resource you want to create. Be as detailed as possible!
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'A 10-page storybook about a brave little astronaut exploring a candy planet...'"
          className="flex-grow mb-4 text-base"
          rows={10}
        />
        <Button type="submit" isLoading={isLoading} disabled={!prompt.trim()}>
          {!isLoading && <Sparkles className="mr-2 h-4 w-4" />}
          Generate Blueprint
        </Button>
      </form>
    </div>
  );
}