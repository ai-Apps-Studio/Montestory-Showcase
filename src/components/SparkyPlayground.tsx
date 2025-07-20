/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';

// Inițializați funcțiile Firebase. Asigurați-vă că aveți un fișier de configurare.
const functions = getFunctions();
const askSparky = httpsCallable<{ prompt: string }, { text: string }>(functions, 'generateContent');

export function SparkyPlayground() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResponse('');

    try {
      const result = await askSparky({ prompt });
      setResponse(result.data.text);
    } catch (err: any) {
      console.error("Error calling 'askSparky' function:", err);
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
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

      {response && <div className="mt-4 p-4 bg-gray-100 rounded-md"><pre className="whitespace-pre-wrap">{response}</pre></div>}
      {error && <p className="mt-4 text-red-600">Error: {error}</p>}
    </div>
  );
}