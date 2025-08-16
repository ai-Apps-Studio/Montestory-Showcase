/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Message } from 'packages/studio/src/types';
import { Loader2, Send, Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { PageHeader } from './PageHeader';

interface ChatPanelProps {
  messages: Message[];
  isGenerating: boolean;
  onSendMessage: (message: string) => void;
}

export function ChatPanel({ messages, isGenerating, onSendMessage }: ChatPanelProps) {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && !isGenerating) {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800">
      <div className="p-4 border-b border-stone-200 dark:border-stone-800">
        <PageHeader
          title="Sparky Playground"
          description="Generate and refine your project with AI."
        />
      </div>
      <div className="flex-grow overflow-y-auto p-4 space-y-6">
        {messages.map(msg => (
          <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
            {msg.sender === 'ai' && <div className="bg-purple-500 text-white rounded-full h-8 w-8 flex items-center justify-center shrink-0"><Sparkles size={16} /></div>}
            <div className={`p-3 rounded-lg max-w-lg text-sm ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200'}`}>{msg.text}</div>
            {msg.sender === 'user' && <div className="bg-gray-300 dark:bg-gray-600 rounded-full h-8 w-8 flex items-center justify-center shrink-0"><User size={16} /></div>}
          </div>
        ))}
        {isGenerating && (
          <div className="flex items-start gap-3">
            <div className="bg-purple-500 text-white rounded-full h-8 w-8 flex items-center justify-center shrink-0"><Sparkles size={16} /></div>
            <div className="bg-stone-100 dark:bg-stone-800 p-3 rounded-lg"><Loader2 className="animate-spin text-purple-500" /></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="p-4 border-t border-stone-200 dark:border-stone-700">
        <div className="relative">
          <Textarea
            placeholder="Describe the workshop you want to create..."
            className="pr-16"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                handleSubmit(e);
              }
            }}
            disabled={isGenerating}
          />
          <Button type="submit" size="icon" className="absolute top-1/2 right-3 -translate-y-1/2" disabled={isGenerating || !newMessage.trim()}>
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  );
}
