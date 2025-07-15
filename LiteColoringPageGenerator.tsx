/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, RefObject } from 'react';
import { UserProfile } from './index';
import { jsPDF } from 'jspdf';
import { addPdfBrandingFooter } from './utils';
import { Loader2, Sparkles, Download } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface LiteColoringPageGeneratorProps {
  userProfile: UserProfile | null;
  infoMessage: string | null;
  brandName: string;
  aiRef: RefObject<GoogleGenAI | null>;
  setErrorMessage: (message: string | null) => void;
  setInfoMessage: (message: string | null) => void;
  checkAndIncrementAiUsage: () => Promise<boolean>;
}

export const LiteColoringPageGenerator: React.FC<LiteColoringPageGeneratorProps> = ({
  userProfile,
  infoMessage,
  brandName,
  setErrorMessage,
  setInfoMessage,
  checkAndIncrementAiUsage,
  aiRef
}) => {
  const [theme, setTheme] = useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!theme.trim()) {
      setErrorMessage("Please enter a theme for your coloring page.");
      return;
    }
    if (!await checkAndIncrementAiUsage()) return;
    if (!aiRef.current) {
      setErrorMessage("AI Client is not initialized. Please check your API key in settings.");
      return;
    }
    setIsLoading(true);
    setGeneratedImageUrl(null);
    setErrorMessage(null);
    setInfoMessage("Generating your coloring page... this might take a moment.");

    try {
      const promptGenerationRequest = `
        You are an expert prompt engineer for an AI image generator specializing in children's coloring pages.
        The user wants a coloring page with the theme: "${theme}".
        Visual Style Guidance: "simple black and white line art, bold outlines, large easy-to-color areas, suitable for young children to color, engaging and fun for kids."

        Generate a single, DETAILED, and highly effective image prompt for an AI image generator (like Imagen) to create a BLACK AND WHITE coloring page image.
        The image must be:
        - Black and white line art ONLY. No colors, no grayscale, no shading.
        - Have clear, distinct, bold outlines.
        - Contain large, simple, easy-to-color areas.
        - Be engaging and appropriate for children.
        - Directly reflect the user's theme: "${theme}".
        - Avoid text within the image itself.

        Output ONLY the final, refined image prompt string. Do not include any other text, explanations, or markdown.
      `;
      
      const promptResponse = await aiRef.current.models.generateContent({
        model: 'gemini-2.5-flash-preview-04-17',
        contents: promptGenerationRequest,
      });
      const detailedImagePrompt = promptResponse.text.trim();
      setInfoMessage(`Generated image prompt. Now generating image...`);

      const imageGenResponse = await aiRef.current.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: detailedImagePrompt,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
      });

      if (imageGenResponse && Array.isArray(imageGenResponse.generatedImages) && imageGenResponse.generatedImages[0]) {
        const base64ImageBytes = imageGenResponse.generatedImages[0]?.image.imageBytes;
        if (base64ImageBytes) {
          const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
          setGeneratedImageUrl(imageUrl);
          setInfoMessage("Coloring page generated! Click download to get your PDF.");
          handleDownloadPdf(imageUrl);
        } else {
          throw new Error("No image data received from image generation model.");
        }
      } else {
        throw new Error("Invalid response structure from image generation model.");
      }

    } catch (error) {
      console.error("Error generating lite coloring page:", error);
      setErrorMessage(`Failed to generate coloring page: ${(error as Error).message}`);
      setGeneratedImageUrl(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownloadPdf = (imageUrl: string) => {
    if (!imageUrl) return;

    const doc = new jsPDF('p', 'mm', 'a4');
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = pageHeight - margin * 2 - 15; // Reserve space for footer

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(`Your "${theme}" Coloring Page`, pageWidth/2, margin, {align: 'center'});
    
    // Add the image, ensuring it fits within the page dimensions
    doc.addImage(imageUrl, 'JPEG', margin, margin + 10, imgWidth, Math.min(imgHeight, imgWidth * 1.414)); // A4 aspect ratio approx

    // Add watermark/footer
    addPdfBrandingFooter(doc, brandName, undefined, undefined, userProfile?.plan);

    // Trigger download
    doc.save(`${theme.replace(/\s+/g, '_')}_Coloring_Page.pdf`);
    setInfoMessage("Your PDF download has started!");
  };


  return (
    <div className="p-6 bg-slate-100 min-h-full">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-purple-700 mb-6 text-center">Lite Coloring Page Generator</h2>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="liteThemeColoring" className="form-label">Enter a Theme:</label>
            <input
              type="text"
              id="liteThemeColoring"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="form-input mt-1"
              placeholder="e.g., Friendly Space Monsters, Enchanted Forest Animals"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
            Generate & Download PDF
          </button>
        </div>

        {isLoading && (
          <div className="mt-6 text-center">
            <Loader2 className="animate-spin text-purple-600 mx-auto" size={32} />
            <p className="text-sm text-stone-500 mt-2">{infoMessage || "Generating..."}</p>
          </div>
        )}

        {generatedImageUrl && !isLoading && (
          <div className="mt-8 p-4 border border-purple-200 rounded-lg bg-purple-50">
            <h3 className="text-lg font-semibold text-purple-600 mb-3 text-center">Preview of Your Coloring Page:</h3>
            <img src={generatedImageUrl} alt={`Coloring page for theme: ${theme}`} className="w-full max-w-lg mx-auto rounded-md border border-stone-300 shadow-sm" />
            <p className="text-xs text-purple-500 italic text-center mt-2 bg-purple-100 p-1 rounded">
              A watermarked PDF has been downloaded. Upgrade to Premium for non-watermarked assets and more features!
            </p>
            <button
              onClick={() => handleDownloadPdf(generatedImageUrl)}
              className="btn-success-outline w-full mt-4 flex items-center justify-center gap-2"
            >
              <Download size={18} /> Download PDF Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiteColoringPageGenerator;
