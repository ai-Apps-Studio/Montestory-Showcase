/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { SendHorizonal } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch } from '../../contexts/AppContext';

// Define a type for the message structure
interface Message {
  text: string;
  sender: 'user' | 'sparky';
}

/**
 * A visual indicator that the AI is "typing".
 */
const TypingIndicator = () => (
  <div className="flex justify-start">
    <div className="max-w-xs lg:max-w-md px-4 py-3 rounded-lg bg-stone-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100">
      <div className="flex items-center justify-center space-x-1">
        <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full animate-bounce"></div>
      </div>
    </div>
  </div>
);

/**
 * A dedicated panel for the chat interface within the studio.
 */
export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'sparky', text: "Hello! How can I help you create something amazing today?" }
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { generateContent } = useAuth();
  const { setCanvasContent } = useAppDispatch();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isGenerating]);

  const handleSendMessage = async () => {
    if (input.trim() === '' || isGenerating) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsGenerating(true);

    try {
      const result = await generateContent(currentInput);

      const sparkyResponse: Message = { sender: 'sparky', text: result.data.text };
      setMessages(prev => [...prev, sparkyResponse]);
      setCanvasContent(result.data.text); // Update the canvas content
    } catch (error) {
      console.error("Error generating content:", error);
      toast.error("Sorry, I couldn't generate a response. Please try again.");
      // Revert the optimistic UI update on error
      setMessages(prev => prev.filter(msg => msg !== userMessage));
      setInput(currentInput);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="p-4 h-full flex flex-col bg-white dark:bg-gray-800">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Chat with Sparky</h2>
      <div className="flex-1 bg-stone-100 dark:bg-gray-700/50 rounded-lg p-4 mb-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.sender === 'user' ? 'bg-purple-600 text-white' : 'bg-stone-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100'}`}>
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
        {isGenerating && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex items-center space-x-2">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={handleKeyPress} placeholder="Ask Sparky anything..." className="flex-1 p-2 border border-stone-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-purple-500 focus:outline-none" />
        <button onClick={handleSendMessage} className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed" disabled={!input.trim() || isGenerating}>
          <SendHorizonal size={20} />
        </button>
      </div>
    </div>
  );
}