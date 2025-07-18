/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import { Loader2, Star, Download, ChevronLeft } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export const TemplateDetailView: React.FC = () => {
  const { 
    currentTemplate, 
    setActiveView, 
    createProjectFromTemplate, 
    isLoading: isAppLoading 
  } = useAppContext();

  if (!currentTemplate) {
    // Fallback in case the view is rendered without a selected template
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-stone-500 p-8">
        <p className="mb-4">No template selected. Please return to the Showcase.</p>
        <button onClick={() => setActiveView('showcase')} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors">
          <ChevronLeft size={16} />
          Back to Showcase
        </button>
      </div>
    );
  }

  const handleUseTemplate = async () => {
    if (isAppLoading) return;
    await createProjectFromTemplate(currentTemplate);
  };

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-stone-200 bg-white flex-shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveView('showcase')} className="text-stone-500 hover:text-stone-800 transition-colors" aria-label="Back to Showcase">
            <ChevronLeft size={24}/>
          </button>
          <div>
            <h2 className="text-xl font-bold text-stone-800 truncate">{currentTemplate.title}</h2>
            <p className="text-sm text-stone-500">by {currentTemplate.creatorName}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-amber-500">
            <Star size={18} fill="currentColor" />
            <span className="font-bold text-md">{currentTemplate.averageRating.toFixed(1)}</span>
          </div>
          <div className="text-xl font-bold text-purple-700">
            {currentTemplate.price > 0 ? `$${currentTemplate.price.toFixed(2)}` : 'Free'}
          </div>
          <button onClick={handleUseTemplate} disabled={isAppLoading} className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 transition-colors disabled:bg-purple-400 disabled:cursor-not-allowed">
            {isAppLoading && <Loader2 className="animate-spin" size={16} />}
            <Download size={16} />
            Use Template
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {currentTemplate.coverImageUrl && (
            <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
              <img src={currentTemplate.coverImageUrl} alt={currentTemplate.title} className="w-full h-auto object-cover" />
            </div>
          )}
          <div className="bg-white p-8 rounded-lg shadow-sm mb-8">
            <h1 className="text-3xl font-bold text-stone-800 mb-4">About this Template</h1>
            <p className="text-lg text-stone-600 leading-relaxed">{currentTemplate.description}</p>
          </div>

          <h2 className="text-2xl font-bold text-stone-800 mb-4">Components Included</h2>
          <div className="space-y-4">
            {currentTemplate.components?.map((component, index) => (
              <div key={component.id} className="bg-white p-4 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold text-stone-700">{index + 1}. {component.title} <span className="text-sm font-normal text-stone-500">({component.type})</span></h3>
                {component.type === 'TextSection' && (
                  <div className="prose prose-sm max-w-none mt-2 border-t pt-2">
                    <ReactQuill value={component.content as string || ''} readOnly={true} theme="bubble" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};