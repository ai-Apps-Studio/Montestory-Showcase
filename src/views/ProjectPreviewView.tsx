/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project, QuizContent } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { EyeOff } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export const ProjectPreviewView: React.FC<{ project: Project }> = ({ project }) => {
  const { setActiveView } = useAppContext();

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      {/* Preview Header */}
      <header className="flex items-center justify-between p-4 border-b border-stone-200 bg-white flex-shrink-0 z-10 shadow-sm">
        <div>
          <p className="text-xs text-purple-600 font-semibold tracking-wider">PREVIEW MODE</p>
          <h2 className="text-xl font-bold text-stone-800 truncate">{project.title}</h2>
        </div>
        <button 
          onClick={() => setActiveView('workshop-editor')} 
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors"
        >
          <EyeOff size={16} />
          Exit Preview
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Cover Image */}
          {project.coverImageUrl && (
            <div className="mb-8 rounded-lg overflow-hidden shadow-lg">
              <img src={project.coverImageUrl} alt={project.title} className="w-full h-auto object-cover" />
            </div>
          )}

          {/* Introduction */}
          <div className="bg-white p-8 rounded-lg shadow-sm mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4">{project.title}</h1>
            <p className="text-lg text-stone-600 leading-relaxed">{project.description}</p>
          </div>

          {/* Components */}
          <div className="space-y-8">
            {project.components?.map((component, index) => (
              <div key={component.id} className="bg-white p-6 md:p-8 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-stone-700 mb-4">{index + 1}. {component.title}</h3>
                {component.type === 'TextSection' && (
                  <div className="prose max-w-none">
                    <ReactQuill value={component.content as string || ''} readOnly={true} theme="bubble" />
                  </div>
                )}
                {component.type === 'Image' && component.content && typeof component.content === 'string' && (
                  <div className="mt-4">
                    <img src={component.content} alt={component.title} className="rounded-md shadow-md w-full h-auto" />
                  </div>
                )}
                {component.type === 'Quiz' && typeof component.content === 'object' && component.content && 'questions' in component.content && (
                  <div className="space-y-6 mt-4">
                    {(component.content as QuizContent).questions.map((question, qIndex) => (
                      <div key={question.id}>
                        <p className="font-semibold text-stone-800">{qIndex + 1}. {question.questionText}</p>
                        <div className="mt-2 space-y-2">
                          {question.options.map(option => (
                            <label key={option.id} className="flex items-center p-3 border rounded-md cursor-pointer hover:bg-stone-50 transition-colors">
                              <input type="radio" name={`preview_q_${question.id}`} className="form-radio h-4 w-4 text-purple-600 focus:ring-purple-500" />
                              <span className="ml-3 text-stone-700">{option.text}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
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