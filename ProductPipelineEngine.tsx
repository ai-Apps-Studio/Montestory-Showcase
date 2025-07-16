/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, RefObject } from 'react';
import { Loader2, AlertTriangle, Info, Sparkles, Lightbulb, ArrowRight, CheckCircle, Settings, X } from 'lucide-react';
import * as apiService from './apiService';
import { NewProductWizardData } from './DbModels';
import type { GoogleGenAI } from '@google/genai';
import type { Project } from './src/types';

interface ProductGenerationWizardProps {
  onProductCreationInitiated: (newTemplateId: string, newTemplateName: string) => void;
  aiRef: RefObject<GoogleGenAI | null>;
  allProjects?: Project[];
}

export const ProductPipelineEngine: React.FC<ProductGenerationWizardProps> = ({ onProductCreationInitiated, aiRef, allProjects = [] }) => {
  const [currentStep, setCurrentStep] = useState(1);
  
  // Wizard Data State
  const [baseIdea, setBaseIdea] = useState<string>("");
  const [etsyTitle, setEtsyTitle] = useState<string>("");
  const [etsyDescription, setEtsyDescription] = useState<string>("");
  const [etsyTags, setEtsyTags] = useState<string[]>([]);
  
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);
  const [isGeneratingMarketing, setIsGeneratingMarketing] = useState(false);

  const [isLoading, setIsLoading] = useState<boolean>(false); // For final launch
  const [loadingMessage, setLoadingMessage] = useState<string>("Loading...");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    // This correctly checks if the AI client was initialized in the main app
    // and passed down, instead of relying on process.env which doesn't work here.
    if (aiRef.current) {
      console.log("AI client is ready, Product Generation Wizard can proceed.");
    } else {
      setErrorMessage("AI client is not initialized. Please check the Gemini API Key in Global Settings.");
    }

    // Log the received projects to confirm they are passed correctly.
    if (allProjects.length > 0) {
      console.log(`ProductPipelineEngine received ${allProjects.length} projects.`);
    }
  }, [aiRef, allProjects]);

  const handleInspireMe = async () => {
    setIsGeneratingIdea(true);
    setErrorMessage(null);
    try {
      const idea = await apiService.getAIProductIdea();
      setBaseIdea(idea);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to generate product idea.");
    } finally {
      setIsGeneratingIdea(false);
    }
  };

  const handleGenerateMarketingContent = async () => {
    if (!baseIdea.trim()) {
      setErrorMessage("Please provide a base product idea first.");
      return;
    }
    setIsGeneratingMarketing(true);
    setErrorMessage(null);
    try {
      const content = await apiService.generateAIMarketingContent(baseIdea);
      setEtsyTitle(content.etsyTitle);
      setEtsyDescription(content.etsyDescription);
      setEtsyTags(content.etsyTags);
      setCurrentStep(3); // Move to next step upon successful generation
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to generate marketing content.");
    } finally {
      setIsGeneratingMarketing(false);
    }
  };

  const handleLaunchProduction = async () => {
    if (!etsyTitle.trim() || !etsyDescription.trim()) {
      setErrorMessage("Etsy Title and Description are required to launch production.");
      return;
    }
    setIsLoading(true);
    setLoadingMessage("Creating product and launching production pipeline...");
    setErrorMessage(null);
    setInfoMessage(null);

    const productData: NewProductWizardData = {
      baseIdea,
      etsyTitle,
      etsyDescription,
      etsyTags,
    };

    try {
      const result = await apiService.createAndOrchestrateProduct(productData);
      if (result.success) {
        setInfoMessage(`Product "${result.newTemplateName}" created and sent to production pipeline (ID: ${result.newTemplateId}). You will be redirected.`);
        // Reset form for next use
        setBaseIdea("");
        setEtsyTitle("");
        setEtsyDescription("");
        setEtsyTags([]);
        setCurrentStep(1);
        // Notify parent or redirect
        onProductCreationInitiated(result.newTemplateId, result.newTemplateName);
      } else {
        setErrorMessage("Failed to launch product production.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while launching production.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderStepContent = () => {
    switch (currentStep) {
      case 1: // Idea & Conception
        return (
          <div className="space-y-4">
            <label htmlFor="baseIdea" className="block text-sm font-medium text-stone-700">Enter your product idea or keywords:</label>
            <textarea
              id="baseIdea"
              value={baseIdea}
              onChange={(e) => setBaseIdea(e.target.value)}
              rows={4}
              className="form-input w-full"
              placeholder="e.g., 'Printable Advent Calendar for Toddlers - Woodland Theme'"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleInspireMe}
                disabled={isGeneratingIdea}
                className="btn-secondary inline-flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                {isGeneratingIdea ? <Loader2 size={18} className="animate-spin"/> : <Lightbulb size={18}/>}
                Inspire Me! (AI Suggestion)
              </button>
              <button
                onClick={() => { if (baseIdea.trim()) setCurrentStep(2); else setErrorMessage("Please provide an idea.");}}
                disabled={!baseIdea.trim()}
                className="btn-primary inline-flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                Next: Marketing Content <ArrowRight size={18}/>
              </button>
            </div>
          </div>
        );
      case 2: // Marketing Content
        return (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">Based on idea: <strong className="text-blue-700">"{baseIdea}"</strong></p>
            <button
              onClick={handleGenerateMarketingContent}
              disabled={isGeneratingMarketing || !baseIdea.trim()}
              className="btn-secondary inline-flex items-center justify-center gap-2 mb-4 w-full"
            >
              {isGeneratingMarketing ? <Loader2 size={18} className="animate-spin"/> : <Sparkles size={18}/>}
              Generate Marketing Content (Title, Description, Tags) with AI
            </button>
            <div>
              <label htmlFor="etsyTitle" className="block text-sm font-medium text-stone-700">Etsy Title:</label>
              <input type="text" id="etsyTitle" value={etsyTitle} onChange={(e) => setEtsyTitle(e.target.value)} className="form-input w-full"/>
            </div>
            <div>
              <label htmlFor="etsyDescription" className="block text-sm font-medium text-stone-700">Etsy Description:</label>
              <textarea id="etsyDescription" value={etsyDescription} onChange={(e) => setEtsyDescription(e.target.value)} rows={6} className="form-input w-full"/>
            </div>
            <div>
              <label htmlFor="etsyTags" className="block text-sm font-medium text-stone-700">Etsy Tags (comma-separated):</label>
              <input type="text" id="etsyTags" value={etsyTags.join(', ')} onChange={(e) => setEtsyTags(e.target.value.split(',').map(t => t.trim()).filter(t => t))} className="form-input w-full"/>
            </div>
             <div className="flex justify-between items-center mt-6">
                <button onClick={() => setCurrentStep(1)} className="btn-secondary-outline">Back to Idea</button>
                <button 
                    onClick={() => { if (etsyTitle.trim() && etsyDescription.trim()) setCurrentStep(3); else setErrorMessage("Please ensure Title and Description are filled.");}}
                    disabled={!etsyTitle.trim() || !etsyDescription.trim()}
                    className="btn-primary inline-flex items-center gap-2"
                >
                    Next: Preview & Launch <ArrowRight size={18}/>
                </button>
            </div>
          </div>
        );
      case 3: // Preview & Launch
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-blue-700">Summary:</h4>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm"><strong>Title:</strong> {etsyTitle}</p>
                <p className="text-sm mt-1"><strong>Description (excerpt):</strong> {etsyDescription.substring(0, 150)}...</p>
                <p className="text-sm mt-1"><strong>Tags:</strong> {(etsyTags || []).join(', ')}</p>
            </div>
            <p className="text-xs text-stone-500">By launching, a new product entry will be created, and the full generation pipeline (assets, mockups, pricing, packaging) will be triggered in the background.</p>
            <div className="flex justify-between items-center mt-6">
                <button onClick={() => setCurrentStep(2)} className="btn-secondary-outline">Back to Marketing</button>
                <button
                    onClick={handleLaunchProduction}
                    disabled={isLoading}
                    className="btn-success inline-flex items-center justify-center gap-2"
                >
                {isLoading ? <Loader2 size={20} className="animate-spin"/> : <CheckCircle size={20}/>}
                Launch Full Production
                </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };
  
  const wizardStepsConfig = [
    { id: 1, label: "Idea & Conception" },
    { id: 2, label: "Marketing Content" },
    { id: 3, label: "Launch Production" },
  ];

  return (
    <div className="min-h-screen bg-blue-50 text-stone-800 py-8 px-4 sm:px-6 lg:px-8">
      <header className="text-center mb-10">
        <Settings size={48} className="mx-auto mb-4 text-blue-500" />
        <h1 className="text-4xl sm:text-5xl font-bold text-blue-600">Product Generation Wizard</h1>
        <p className="mt-3 text-lg text-stone-600">Create a new digital product from idea to production-ready.</p>
      </header>

      {(isLoading || isGeneratingIdea || isGeneratingMarketing) && (
        <div className="fixed inset-0 bg-slate-800 bg-opacity-75 flex items-center justify-center z-50" aria-live="assertive">
          <div className="bg-white p-6 rounded-lg shadow-xl text-center">
            <Loader2 size={36} className="animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-blue-700 font-semibold">
                {isLoading ? loadingMessage : isGeneratingIdea ? "Generating idea..." : "Generating marketing content..."}
            </p>
          </div>
        </div>
      )}
      {errorMessage && (
        <div role="alert" className="mb-6 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-center flex items-center justify-center gap-2">
            <AlertTriangle size={20} className="shrink-0" /> 
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="ml-auto p-1 text-red-600 hover:text-red-800"><X size={16}/></button>
        </div>
      )}
      {!isLoading && infoMessage && !errorMessage && (
        <div role="status" className="mb-6 p-3 bg-sky-100 border border-sky-400 text-sky-700 rounded-md text-center flex items-center justify-center gap-2">
            <Info size={20} className="shrink-0" /> 
            <span>{infoMessage}</span>
            <button onClick={() => setInfoMessage(null)} className="ml-auto p-1 text-sky-600 hover:text-sky-800"><X size={16}/></button>
        </div>
      )}

      <main className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-2xl border border-blue-200">
        {/* Wizard Steps Navigation */}
        <div className="mb-8 border-b border-blue-200 pb-4">
            <nav className="flex items-center justify-center space-x-2 sm:space-x-4" aria-label="Wizard Steps">
                {wizardStepsConfig.map((step, index) => (
                <React.Fragment key={step.id}>
                    {index > 0 && <ArrowRight size={18} className={`text-stone-300 shrink-0 ${currentStep >= step.id ? '!text-blue-500' : ''}`} />}
                    <button
                        onClick={() => { if (step.id < currentStep || (step.id === 2 && baseIdea) || (step.id === 3 && etsyTitle && etsyDescription ) ) setCurrentStep(step.id)}}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap
                            ${currentStep === step.id ? 'bg-blue-600 text-white shadow-sm' : 
                            (step.id < currentStep || (step.id === 2 && baseIdea) || (step.id === 3 && etsyTitle && etsyDescription )) ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' :
                            'bg-stone-100 text-stone-500 cursor-not-allowed'}`}
                        aria-current={currentStep === step.id ? 'page' : undefined}
                        disabled={!(step.id <= currentStep || (step.id === 2 && baseIdea) || (step.id === 3 && etsyTitle && etsyDescription ))}
                    >
                        {step.label}
                    </button>
                </React.Fragment>
                ))}
            </nav>
        </div>
        
        <div className="min-h-[300px] p-4 border border-blue-100 rounded-lg bg-blue-50/30">
          {renderStepContent()}
        </div>
      </main>
      
      <footer className="text-center mt-16 py-8 border-t border-blue-100">
        <p className="text-sm text-stone-500">&copy; {new Date().getFullYear()} AI Play Studio. Wizard Mode.</p>
      </footer>
    </div>
  );
};

// Add basic styling if not already covered by other modules' global styles
const wizardStyles = document.createElement('style');
wizardStyles.innerHTML = `
  .form-input, .form-textarea {
    display: block;
    width: 100%;
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem; /* text-sm */
    border: 1px solid #d1d5db; /* stone-300 */
    border-radius: 0.375rem; /* rounded-md */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
    background-color: white;
  }
  .form-input:focus, .form-textarea:focus {
    outline: 2px solid transparent;
    outline-offset: 2px;
    border-color: #3b82f6; /* blue-500 */
    box-shadow: 0 0 0 2px #3b82f6;
  }
  .btn-primary {
    background-color: #3b82f6; /* blue-600 */
    color: white;
    font-weight: 600;
    padding: 0.625rem 1rem; /* py-2.5 px-4 */
    border-radius: 0.375rem; /* rounded-lg */
  }
  .btn-primary:hover { background-color: #2563eb; /* blue-700 */ }
  .btn-primary:disabled { background-color: #9ca3af !important; cursor: not-allowed !important; }

  .btn-secondary {
    background-color: #60a5fa; /* blue-400 */
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
  }
  .btn-secondary:hover { background-color: #3b82f6; /* blue-500 */ }
  .btn-secondary:disabled { background-color: #9ca3af !important; cursor: not-allowed !important; }
  
  .btn-secondary-outline {
    background-color: transparent;
    color: #3b82f6; /* blue-600 */
    border: 1px solid #3b82f6;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
  }
  .btn-secondary-outline:hover { background-color: #eff6ff; /* blue-50 */ }
  .btn-secondary-outline:disabled { color: #9ca3af !important; border-color: #d1d5db !important; cursor: not-allowed !important; }

  .btn-success {
    background-color: #16a34a; /* green-600 */
    color: white;
    font-weight: 600;
    padding: 0.75rem 1.25rem; /* py-3 px-5 */
    border-radius: 0.375rem;
  }
  .btn-success:hover { background-color: #15803d; /* green-700 */ }
  .btn-success:disabled { background-color: #9ca3af !important; cursor: not-allowed !important; }
`;
document.head.appendChild(wizardStyles);