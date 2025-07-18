/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import ReactQuill from 'react-quill';
import { WorkshopComponent } from '../../types';
import { Search, X } from 'lucide-react';

interface TextSectionEditorProps {
  component: WorkshopComponent;
  onContentChange: (componentId: string, content: string) => void;
}

export const TextSectionEditor: React.FC<TextSectionEditorProps> = ({ component, onContentChange }) => {
  const [findReplaceState, setFindReplaceState] = useState<{ findTerm: string; replaceTerm: string; matches: number[]; currentIndex: number; } | null>(null);
  const quillRef = useRef<ReactQuill | null>(null);

  const toggleFindReplace = () => {
    if (findReplaceState) {
      const editor = quillRef.current?.getEditor();
      editor?.formatText(0, editor.getLength(), 'background', false);
      setFindReplaceState(null);
    } else {
      setFindReplaceState({ findTerm: '', replaceTerm: '', matches: [], currentIndex: -1 });
    }
  };

  const handleFindTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const findTerm = e.target.value;
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    editor.formatText(0, editor.getLength(), 'background', false);
    if (!findTerm) {
      setFindReplaceState(prev => ({ ...prev!, findTerm, matches: [], currentIndex: -1 }));
      return;
    }

    const text = editor.getText();
    const matches = [];
    const regex = new RegExp(findTerm, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      matches.push(match.index);
    }
    
    matches.forEach(index => editor.formatText(index, findTerm.length, 'background', 'rgba(250, 204, 21, 0.5)'));
    setFindReplaceState(prev => ({ ...prev!, findTerm, matches, currentIndex: matches.length > 0 ? 0 : -1 }));

    if (matches.length > 0) {
      editor.setSelection(matches[0], findTerm.length);
      editor.focus();
    }
  };

  const handleReplace = (replaceAll: boolean) => {
    if (!findReplaceState || findReplaceState.matches.length === 0) return;
    const { findTerm, replaceTerm, matches, currentIndex } = findReplaceState;
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const targets = replaceAll ? [...matches].reverse() : [matches[currentIndex]];
    targets.forEach(index => {
      editor.deleteText(index, findTerm.length);
      editor.insertText(index, replaceTerm);
    });

    onContentChange(component.id, editor.root.innerHTML);
    
    if (replaceAll) {
      setFindReplaceState(null);
    } else {
      handleFindTermChange({ target: { value: findTerm } } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <div className="bg-white relative">
      <button onClick={toggleFindReplace} className="absolute top-2 right-2 z-10 p-1 text-stone-500 hover:bg-stone-200 rounded-full"><Search size={16}/></button>
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={component.content as string || ''}
        onChange={(content) => onContentChange(component.id, content)}
        modules={{ toolbar: [[{ 'header': [1, 2, false] }], ['bold', 'italic', 'underline','strike'], [{'list': 'ordered'}, {'list': 'bullet'}], ['link', 'clean']]}}
      />
      {findReplaceState && (
        <div className="absolute bottom-0 left-0 right-0 bg-stone-100 p-2 border-t border-stone-200 flex items-center gap-2 text-sm z-10 animate-fade-in-up-short">
          <input type="text" placeholder="Find" value={findReplaceState.findTerm} onChange={handleFindTermChange} className="form-input text-sm py-1 px-2 w-40" />
          <span className="text-xs text-stone-500 w-20">{findReplaceState.matches.length > 0 ? `${findReplaceState.currentIndex + 1} of ${findReplaceState.matches.length}` : '0 matches'}</span>
          <input type="text" placeholder="Replace" value={findReplaceState.replaceTerm} onChange={(e) => setFindReplaceState(prev => ({...prev!, replaceTerm: e.target.value}))} className="form-input text-sm py-1 px-2 w-40" />
          <button onClick={() => handleReplace(false)} className="px-3 py-1 bg-white border border-stone-300 rounded-md hover:bg-stone-50">Replace</button>
          <button onClick={() => handleReplace(true)} className="px-3 py-1 bg-white border border-stone-300 rounded-md hover:bg-stone-50">All</button>
          <button onClick={toggleFindReplace} className="ml-auto text-stone-500 hover:text-stone-800"><X size={18} /></button>
        </div>
      )}
    </div>
  );
};