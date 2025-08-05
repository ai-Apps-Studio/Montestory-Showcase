/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, RefObject } from 'react';
import { UserProfile } from '../types';
import { jsPDF } from 'jspdf';
import { addPdfBrandingFooter } from '../lib/utils';
import { Loader2, Sparkles, Download, AlertTriangle, Info as InfoIcon } from 'lucide-react';

interface LiteColoringPageGeneratorProps {
  userProfile: UserProfile | null;
  infoMessage: string | null;
  brandName: string;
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
  checkAndIncrementAiUsage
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

    setIsLoading(true);
    setGeneratedImageUrl(null);
    setErrorMessage(null);
    setInfoMessage("Generating your coloring page... this might take a moment.");

    try {
      // Step 1: Generate prompt via proxy
      const promptPayload = {
        url: '/vertex-ai-proxy',
        data: {
          type: 'coloring-prompt',
          theme
        }
      };
      const promptRes = await fetch('/vertex-ai-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: 'vertex-ai-prompt-endpoint',
          data: { theme }
        })
      });
      const promptData = await promptRes.json();
      const detailedImagePrompt = promptData.prompt || theme;
      setInfoMessage(`Generated image prompt. Now generating image...`);

      // Step 2: Generate image via proxy
      const imageRes = await fetch('/vertex-ai-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: 'vertex-ai-image-endpoint',
          data: { prompt: detailedImagePrompt }
        })
      });
      const imageData = await imageRes.json();
      const base64ImageBytes = imageData.imageBytes;
      if (base64ImageBytes) {
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        setGeneratedImageUrl(imageUrl);
        setInfoMessage("Coloring page generated! Click download to get your PDF.");
        handleDownloadPdf(imageUrl);
      } else {
        throw new Error("No image data received from image generation model.");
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
            disabled={isLoading || !theme.trim()}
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
