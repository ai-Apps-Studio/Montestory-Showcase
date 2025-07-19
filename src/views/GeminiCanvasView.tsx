/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { WorkshopEditorView } from './WorkshopEditorView';
import { Send, MessageSquare, LayoutTemplate } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '../firebaseConfig'; // Assuming firebase config is exported from here

interface ChatMessage {
  author: 'user' | 'sparky';
  text: string;
}

/**
 * Custom hook for tracking media query status.
 * @param query The media query string to watch.
 * @returns boolean indicating if the query matches.
 */
const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(window.matchMedia(query).matches);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);
    mediaQueryList.addEventListener('change', listener);
    return () => mediaQueryList.removeEventListener('change', listener);
  }, [query]);

  return matches;
};

/**
 * A placeholder for the chat panel component.
 */
const ChatPanel: React.FC = () => {
  const [userInput, setUserInput] = useState('');
  const [conversation, setConversation] = useState<ChatMessage[]>([
    {
      author: 'sparky',
      text: 'Hello! How can I help you create something amazing today? Try asking me to "create a coloring page about safari animals".'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation, isLoading]);

  // Placeholder function to simulate a backend call
  const getSparkyResponse = async (prompt: string): Promise<string> => {
    try {
      const functions = getFunctions(app);
      const askSparkySimpleCallable = httpsCallable(functions, 'askSparkySimple');
      const response = await askSparkySimpleCallable({ prompt });
      const data = response.data as { text: string };
      return data.text;
    } catch (error) {
      console.error("Error calling Firebase Function:", error);
      return "Sorry, I couldn't connect to the backend. Please check the console for errors.";
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = userInput.trim();
    if (!trimmedInput || isLoading) return;

    const userMessage: ChatMessage = { author: 'user', text: trimmedInput };
    setConversation(prev => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    const sparkyResponseText = await getSparkyResponse(trimmedInput);
    const sparkyMessage: ChatMessage = { author: 'sparky', text: sparkyResponseText };

    setConversation(prev => [...prev, sparkyMessage]);
    setIsLoading(false);
  };

  return (
    <div className="bg-white h-full border-r border-stone-200 flex flex-col">
      <div className="p-4 border-b border-stone-200">
        <h2 className="text-xl font-bold text-stone-800">Chat with Sparky</h2>
      </div>
      <div className="flex-1 p-4 space-y-4 overflow-y-auto" aria-live="polite">
        {conversation.map((msg, index) => (
          <div key={index} className={`flex items-start gap-2.5 ${msg.author === 'user' ? 'justify-end' : ''}`}>
            {msg.author === 'sparky' && (
              <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center font-bold text-purple-700 flex-shrink-0">S</div>
            )}
            <div className="flex flex-col gap-1 w-full max-w-[320px]">
              <div className={`flex items-center space-x-2 rtl:space-x-reverse ${msg.author === 'user' ? 'justify-end' : ''}`}>
                <span className="text-sm font-semibold text-gray-900">{msg.author === 'sparky' ? 'Sparky' : 'You'}</span>
              </div>
              <div className={`flex flex-col leading-1.5 p-4 border-gray-200 ${msg.author === 'sparky' ? 'bg-gray-100 rounded-e-xl rounded-es-xl' : 'bg-purple-600 text-white rounded-s-xl rounded-ee-xl'}`}>
                <p className="text-sm font-normal">{msg.text}</p>
              </div>
            </div>
          </div>
        ))}
        {isLoading && <ThinkingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="p-4 border-t border-stone-200 mt-auto bg-white">
        <div className="relative">
          <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} className="w-full p-3 pr-12 border border-stone-300 rounded-lg focus:ring-purple-500 focus:border-purple-500" placeholder="Ask Sparky..." disabled={isLoading} />
          <button type="submit" className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-500 hover:text-purple-600 disabled:opacity-50" disabled={isLoading}>
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const ThinkingIndicator: React.FC = () => (
  <div className="flex items-start gap-2.5">
    <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center font-bold text-purple-700 flex-shrink-0">S</div>
    <div className="flex items-center space-x-2 rtl:space-x-reverse">
        <div className="flex flex-col leading-1.5 p-4 border-gray-200 bg-gray-100 rounded-e-xl rounded-es-xl">
            <div className="flex space-x-1.5">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
            </div>
        </div>
    </div>
  </div>
);

export const GeminiCanvasView: React.FC = () => {
  const { currentProject } = useAppContext();
  const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
  const isDesktop = useMediaQuery('(min-width: 1024px)'); // lg breakpoint

  if (!currentProject) {
    return <div className="p-8">No project selected. Please go back to the dashboard.</div>;
  }

  if (isDesktop) {
    return (
      <div className="flex h-full bg-stone-100">
        <div className="w-1/3 min-w-[350px] max-w-[500px] flex-shrink-0"><ChatPanel /></div>
        <div className="flex-1 overflow-y-auto"><WorkshopEditorView project={currentProject} /></div>
      </div>
    );
  }

  // Mobile/Tablet Tabbed View
  return (
    <div className="flex flex-col h-full bg-stone-100">
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chat' && <ChatPanel />}
        {activeTab === 'canvas' && <WorkshopEditorView project={currentProject} />}
      </div>
      <div className="flex border-t border-stone-300 bg-white shadow-up">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex flex-col items-center justify-center p-3 text-sm transition-colors ${activeTab === 'chat' ? 'text-purple-600 bg-purple-50' : 'text-stone-500 hover:bg-stone-100'}`}
        >
          <MessageSquare size={20} />
          <span className="mt-1">Chat</span>
        </button>
        <button
          onClick={() => setActiveTab('canvas')}
          className={`flex-1 flex flex-col items-center justify-center p-3 text-sm transition-colors ${activeTab === 'canvas' ? 'text-purple-600 bg-purple-50' : 'text-stone-500 hover:bg-stone-100'}`}
        >
          <LayoutTemplate size={20} />
          <span className="mt-1">Canvas</span>
        </button>
      </div>
    </div>
  );
};