/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo, useMemo } from 'react';
import { Loader2, Wand2, AlertTriangle } from 'lucide-react';
import { useAppState } from '../contexts/AppContext';
import { Input } from '../components/ui/Input';
import P5CardPreviewCanvas, { SuggestedItemForP5 } from '../../components/P5CardPreviewCanvas';

// A simple debounce hook. In a real app, this might come from a utility library.
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

/**
 * A hypothetical hook to encapsulate Gemini API logic.
 * This would contain the actual `fetch` call to your backend/cloud function.
 */
const useGeminiApi = (prompt: string) => {
  const [data, setData] = useState<SuggestedItemForP5[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prompt) {
      setData(null);
      return;
    }

    const generateContent = async () => {
      setIsGenerating(true);
      setError(null);
      try {
        // In a real app, you would call your backend here, which then calls the Gemini API.
        // This is a mocked response for demonstration.
        console.log(`Fetching content for prompt: "${prompt}"`);
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay

        // Mocked data structure
        const mockData: SuggestedItemForP5[] = Array.from({ length: 10 }, (_, i) => ({
          id: `item-${i}`,
          imageUrl: `https://picsum.photos/seed/${prompt.replace(/\s/g, '')}${i}/200/300`,
          userLabel: `${prompt} #${i + 1}`,
        }));

        setData(mockData);
      } catch (err) {
        console.error("Error generating content:", err);
        setError("Failed to generate content. Please try again.");
      } finally {
        setIsGenerating(false);
      }
    };

    generateContent();
  }, [prompt]); // This effect runs when the debounced prompt changes

  return { data, isGenerating, error };
};

const GeminiCanvasViewComponent = () => {
  const { currentProject } = useAppState();
  const [prompt, setPrompt] = useState('');
  const debouncedPrompt = useDebounce(prompt, 500); // Debounce input by 500ms

  // Use a memoized prompt that includes project context
  const effectivePrompt = useMemo(() => {
    if (!debouncedPrompt) return '';
    // Example of adding project context to the prompt
    return `For the project "${currentProject?.name}", generate ideas based on: ${debouncedPrompt}`;
  }, [debouncedPrompt, currentProject?.name]);

  const { data: generatedItems, isGenerating, error } = useGeminiApi(effectivePrompt);

  const renderCanvasContent = () => {
    if (isGenerating && !generatedItems) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-stone-500">
          <Loader2 className="animate-spin mb-4" size={48} />
          <p>Generating ideas...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-red-500">
          <AlertTriangle className="mb-4" size={48} />
          <p>{error}</p>
        </div>
      );
    }

    if (!generatedItems) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-stone-400">
          <Wand2 className="mb-4" size={48} />
          <p>Start typing in the prompt box to generate creative content.</p>
        </div>
      );
    }

    return <P5CardPreviewCanvas items={generatedItems} />;
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-stone-200 bg-white">
        <h1 className="text-xl font-bold text-stone-800">
          Workshop: <span className="text-purple-600">{currentProject?.name || 'Untitled Project'}</span>
        </h1>
        <div className="mt-2">
          <Input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the content you want to create..."
          />
        </div>
      </header>
      <main className="flex-1 bg-stone-50 overflow-auto relative">
        {renderCanvasContent()}
      </main>
    </div>
  );
};

export const GeminiCanvasView = memo(GeminiCanvasViewComponent);