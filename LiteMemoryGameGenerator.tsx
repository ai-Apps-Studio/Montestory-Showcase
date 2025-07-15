/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, RefObject } from 'react';
import { UserProfile, parseJsonFromAiResponse } from './index'; 
import { Loader2, Sparkles, ToyBrick } from 'lucide-react';

interface LiteMemoryGameGeneratorProps {
  userProfile: UserProfile | null;
  infoMessage: string | null;
  aiRef: RefObject<GoogleGenAI | null>;
  setErrorMessage: (message: string | null) => void;
  setInfoMessage: (message: string | null) => void;
  checkAndIncrementAiUsage: () => Promise<boolean>;
}

export const LiteMemoryGameGenerator: React.FC<LiteMemoryGameGeneratorProps> = ({
  userProfile,
  infoMessage,
  aiRef,
  setErrorMessage,
  setInfoMessage,
  checkAndIncrementAiUsage
}) => {
  const [theme, setTheme] = useState('');
  const [generatedPairs, setGeneratedPairs] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!theme.trim()) {
      setErrorMessage("Please enter a theme for your memory game pairs.");
      return;
    }
    if (!await checkAndIncrementAiUsage()) return;
    if (!aiRef.current) {
      setErrorMessage("AI Client is not initialized. Please check your API key in settings.");
      return;
    }

    setIsLoading(true);
    setGeneratedPairs(null);
    setErrorMessage(null);
    setInfoMessage("Generating memory game pairs...");

    try {
      const prompt = `
        You are an educational game designer. Generate a list of 6 to 8 simple, distinct, and easily recognizable items related to the theme "${theme}".
        These items will be used for a children's memory matching game. Each item should be a single word or very short phrase.
        Output a valid JSON array of strings. Each string in the array is one item for a pair (so the array length will be 6 to 8).
        Example for theme "Farm Animals": ["cow", "pig", "sheep", "chicken", "horse", "duck", "rooster", "barn"]
        Example for theme "Fruits": ["apple", "banana", "orange", "grape", "strawberry", "pear", "mango"]
      `;
      
      const response = await aiRef.current.models.generateContent({
        model: 'gemini-2.5-flash-preview-04-17',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsedData = parseJsonFromAiResponse(response.text);
      
      if (Array.isArray(parsedData) && parsedData.every(item => typeof item === 'string')) {
        setGeneratedPairs(parsedData.slice(0, 8)); // Max 8 pairs
        setInfoMessage("Memory game pairs generated successfully!");
      } else {
        throw new Error("AI response was not a valid array of strings for game pairs.");
      }

    } catch (error) {
      console.error("Error generating lite memory game pairs:", error);
      setErrorMessage(`Failed to generate game pairs: ${(error as Error).message}`);
      setGeneratedPairs(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-100 min-h-full">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-purple-700 mb-6 text-center">Lite Memory Game Idea Generator</h2>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="liteThemeMemory" className="form-label">Enter a Theme:</label>
            <input
              type="text"
              id="liteThemeMemory"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="form-input mt-1"
              placeholder="e.g., Ocean Creatures, Musical Instruments"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
            Generate Game Pairs
          </button>
        </div>

        {isLoading && (
          <div className="mt-6 text-center">
            <Loader2 className="animate-spin text-purple-600 mx-auto" size={32} />
            <p className="text-sm text-stone-500 mt-2">{infoMessage || "Generating..."}</p>
          </div>
        )}

        {generatedPairs && !isLoading && (
          <div className="mt-8 p-4 border border-purple-200 rounded-lg bg-purple-50">
            <h3 className="text-lg font-semibold text-purple-600 mb-3 text-center">Generated Memory Game Pairs:</h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {generatedPairs.map((item, index) => (
                <li key={index} className="bg-white p-3 rounded-md shadow-sm border border-purple-100 text-center text-purple-700 font-medium">
                  <ToyBrick size={16} className="inline-block mr-2 text-purple-500" />
                  {item}
                </li>
              ))}
            </ul>
            {userProfile?.plan === 'free' && (
              <p className="text-xs text-purple-500 italic text-center mt-3 bg-purple-100 p-1 rounded">
                Generated in Lite Mode - Text Pairs Only. Upgrade to Premium for image generation and full game creation!
              </p>
            )}
            <p className="text-xs text-stone-500 mt-3 text-center">
                These are {generatedPairs.length} items. For a memory game, you'd create two cards for each item.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiteMemoryGameGenerator;