/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { ChatPanel } from '@/components/ui/ChatPanel';
import { CanvasPanel } from '@/components/ui/CanvasPanel';
import { WorkshopEditor } from '@/components/ui/WorkshopEditor';
import { Button } from '@/components/ui/Button';
import { Project, Message } from '@/types';
import toast from 'react-hot-toast';

const functions = getFunctions();
// This callable function should take a prompt and return a complete Project object.
const generateProjectFromPrompt = httpsCallable<{ prompt: string }, Project>(functions, 'generateProjectFromPrompt');

const initialMessages: Message[] = [
    { id: '1', text: 'Hello! I am Sparky, your AI assistant. How can I help you create something amazing today?', sender: 'ai' }
];

const MOBILE_BREAKPOINT = 768; // Tailwind's `md` breakpoint

/**
 * Renders the main editor view, which includes the chat panel and the workshop canvas.
 * This component manages the responsive layout and all state for the editor.
 */
export function EditorView() {
  const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
  const [isMobile, setIsMobile] = useState(false);

  // Centralized state management for the editor logic
  const [project, setProject] = useState<Project | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /**
   * Handles the logic for generating a project from a user prompt by calling a Firebase Function.
   * This function orchestrates the entire user-AI interaction flow.
   */
  const handleSendMessage = useCallback(async (message: string) => {
    const userMessage: Message = { id: Date.now().toString(), text: message, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);

    setIsParsing(true);
    setError(null);
    setProject(null);

    let aiResponse: Message;

    try {
      const result = await generateProjectFromPrompt({ prompt: message });
      const newProject = result.data;
      if (!newProject || !newProject.id) {
        throw new Error("The AI returned an invalid project structure.");
      }
      setProject(newProject);
      aiResponse = { id: Date.now().toString(), text: `I've created a draft for your project: "${newProject.title}". You can see it on the canvas.`, sender: 'ai' };
    } catch (err: any) {
      console.error("Error calling Firebase Function:", err);
      const errorText = err.message || "The AI failed to generate a valid project. Please try rephrasing your request.";
      setError(errorText);
      aiResponse = { id: Date.now().toString(), text: errorText, sender: 'ai' };
      toast.error(errorText);
    } finally {
      setIsParsing(false);
    }
    
    setMessages(prev => [...prev, aiResponse]);
  }, []);

  // Mobile View with Bottom Tabs
  if (isMobile) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-grow overflow-y-auto">
          {activeTab === 'chat' && <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />}
          {activeTab === 'canvas' && <CanvasPanel><WorkshopEditor project={project} isParsing={isParsing} error={error} /></CanvasPanel>}
        </div>
        <div className="flex-shrink-0 grid grid-cols-2 gap-px border-t bg-stone-100 dark:bg-stone-900">
          <Button
            variant={activeTab === 'chat' ? 'secondary' : 'ghost'}
            className="rounded-none h-12"
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </Button>
          <Button
            variant={activeTab === 'canvas' ? 'secondary' : 'ghost'}
            className="rounded-none h-12"
            onClick={() => setActiveTab('canvas')}
          >
            Canvas
          </Button>
        </div>
      </div>
    );
  }

  // Desktop View with Side-by-Side Panels
  return (
    <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] lg:grid-cols-[400px_1fr] h-full">
      <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />
      <CanvasPanel><WorkshopEditor project={project} isParsing={isParsing} error={error} /></CanvasPanel>
    </div>
  );
}
