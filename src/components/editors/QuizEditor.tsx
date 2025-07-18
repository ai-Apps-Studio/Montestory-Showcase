/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { WorkshopComponent, QuizQuestion, QuizOption, QuizContent } from '../../types';
import { Plus, X, GripVertical, AlertTriangle } from 'lucide-react';
import { Droppable, Draggable } from 'react-beautiful-dnd';

interface QuizEditorProps {
  component: WorkshopComponent;
  onQuizChange: (componentId: string, newContent: QuizContent) => void;
}

export const QuizEditor: React.FC<QuizEditorProps> = ({ component, onQuizChange }) => {
  const quizContent = component.content as QuizContent;

  const validationErrors = useMemo(() => {
    const errors: { [questionId: string]: string[] } = {};
    quizContent?.questions.forEach(question => {
      const questionErrors: string[] = [];
      if (question.options.length < 2) questionErrors.push('At least 2 options are required.');
      if (question.correctOptionId === null) questionErrors.push('A correct answer must be selected.');
      if (questionErrors.length > 0) errors[question.id] = questionErrors;
    });
    return errors;
  }, [quizContent]);

  const updateQuestion = (questionId: string, updates: Partial<QuizQuestion>) => {
    const newQuestions = quizContent.questions.map(q => q.id === questionId ? { ...q, ...updates } : q);
    onQuizChange(component.id, { ...quizContent, questions: newQuestions });
  };

  const updateOption = (questionId: string, optionId: string, newText: string) => {
    const newQuestions = quizContent.questions.map(q => {
      if (q.id === questionId) {
        const newOptions = q.options.map(o => o.id === optionId ? { ...o, text: newText } : o);
        return { ...q, options: newOptions };
      }
      return q;
    });
    onQuizChange(component.id, { ...quizContent, questions: newQuestions });
  };

  const addQuestion = () => {
    const newQuestion: QuizQuestion = { id: `q-${Date.now()}`, questionText: 'New Question', options: [], correctOptionId: null };
    onQuizChange(component.id, { ...quizContent, questions: [...quizContent.questions, newQuestion] });
  };

  const deleteQuestion = (questionId: string) => {
    const newQuestions = quizContent.questions.filter(q => q.id !== questionId);
    onQuizChange(component.id, { ...quizContent, questions: newQuestions });
  };

  const addOption = (questionId: string) => {
    const newOption: QuizOption = { id: `opt-${Date.now()}`, text: 'New Option' };
    const newQuestions = quizContent.questions.map(q => q.id === questionId ? { ...q, options: [...q.options, newOption] } : q);
    onQuizChange(component.id, { ...quizContent, questions: newQuestions });
  };

  const deleteOption = (questionId: string, optionId: string) => {
    const newQuestions = quizContent.questions.map(q => {
      if (q.id === questionId) {
        const newOptions = q.options.filter(o => o.id !== optionId);
        const correctOptionStillExists = newOptions.some(o => o.id === q.correctOptionId);
        return { ...q, options: newOptions, correctOptionId: correctOptionStillExists ? q.correctOptionId : null };
      }
      return q;
    });
    onQuizChange(component.id, { ...quizContent, questions: newQuestions });
  };

  if (!quizContent || !Array.isArray(quizContent.questions)) {
    return <div className="p-4 bg-white text-stone-500">Initializing quiz...</div>;
  }

  return (
    <div className="p-4 bg-white">
      <Droppable droppableId={component.id} type="question">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
            {quizContent.questions.map((question, qIndex) => {
              const questionErrors = validationErrors[question.id];
              return (
                <Draggable key={question.id} draggableId={question.id} index={qIndex}>
                  {(provided, snapshot) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} className={`p-3 bg-stone-100 rounded-md border relative group ${questionErrors ? 'border-amber-400 bg-amber-50' : 'border-stone-200'} ${snapshot.isDragging ? 'shadow-md' : ''}`}>
                      <div className="flex items-start">
                        <div {...provided.dragHandleProps} className="text-stone-400 hover:text-stone-600 pr-3 pt-1 cursor-grab active:cursor-grabbing"><GripVertical size={18} /></div>
                        <div className="flex-grow">
                          <button onClick={() => deleteQuestion(question.id)} className="absolute top-2 right-2 text-stone-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Delete question"><X size={16} /></button>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{qIndex + 1}.</span>
                            <input type="text" value={question.questionText} onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })} className="font-semibold bg-transparent focus:outline-none focus:ring-0 border-b border-transparent hover:border-stone-300 focus:border-purple-500 w-full p-0" />
                            {questionErrors && (
                              <div className="relative group/tooltip ml-auto flex-shrink-0">
                                <AlertTriangle className="text-amber-500" size={18} />
                                <div className="absolute bottom-full mb-2 -right-1/2 translate-x-1/2 w-64 bg-stone-800 text-white text-xs rounded py-2 px-3 opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg">
                                  <ul className="list-disc list-inside space-y-1">{questionErrors.map(e => <li key={e}>{e}</li>)}</ul>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="pl-6 mt-2 space-y-1">
                            {question.options.map((option) => (
                              <div key={option.id} className="flex items-center gap-2 group/option">
                                <input type="radio" name={`q_${question.id}`} checked={question.correctOptionId === option.id} onChange={() => updateQuestion(question.id, { correctOptionId: option.id })} className="form-radio h-4 w-4 text-purple-600 focus:ring-purple-500" />
                                <input type="text" value={option.text} onChange={(e) => updateOption(question.id, option.id, e.target.value)} className="text-sm text-stone-700 bg-transparent focus:outline-none focus:ring-0 border-b border-transparent hover:border-stone-300 focus:border-purple-500 w-full p-0" />
                                <button onClick={() => deleteOption(question.id, option.id)} className="text-stone-400 hover:text-red-600 opacity-0 group-hover/option:opacity-100 transition-opacity" aria-label="Delete option"><X size={14} /></button>
                              </div>
                            ))}
                            <button onClick={() => addOption(question.id)} className="mt-2 flex items-center gap-1 text-sm text-purple-600 hover:text-purple-800 font-medium"><Plus size={14} /> Add Option</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              );
            })}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      <button onClick={addQuestion} className="mt-4 flex items-center gap-2 px-3 py-1.5 bg-stone-200 text-stone-800 text-sm font-medium rounded-md hover:bg-stone-300 transition-colors"><Plus size={16} />Add Question</button>
    </div>
  );
};