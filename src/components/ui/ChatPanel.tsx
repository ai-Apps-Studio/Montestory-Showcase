/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Send, Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
}

export function ChatPanel() {
    const { currentUser, generateContent } = useAuth();
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', text: 'Hello! I am Sparky, your AI assistant. How can I help you create something amazing today?', sender: 'ai' }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || isSending) return;

        const userMessage: Message = { id: Date.now().toString(), text: newMessage, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        const promptText = newMessage;
        setNewMessage('');
        setIsSending(true);

        try {
            // This assumes generateContent is a callable function that returns a specific structure.
            const result = await generateContent(promptText);
            const aiResponse: Message = { id: (Date.now() + 1).toString(), text: result.data.text, sender: 'ai' };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error("Error generating content:", error);
            const errorMessage: Message = { id: (Date.now() + 1).toString(), text: 'Sorry, I encountered an error. Please try again.', sender: 'ai' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-800 border-r border-stone-200 dark:border-stone-800">
            <div className="flex-grow overflow-y-auto p-4 space-y-6">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'ai' && <div className="bg-purple-500 text-white rounded-full h-10 w-10 flex items-center justify-center shrink-0"><Sparkles size={20} /></div>}
                        <div className={`p-3 rounded-lg max-w-lg ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-stone-100 dark:bg-gray-700 text-stone-700 dark:text-gray-200'}`}>{msg.text}</div>
                        {msg.sender === 'user' && <div className="bg-blue-500 text-white rounded-full h-10 w-10 flex items-center justify-center shrink-0"><User size={20} /></div>}
                    </div>
                ))}
                {isSending && (
                    <div className="flex items-start gap-3">
                        <div className="bg-purple-500 text-white rounded-full h-10 w-10 flex items-center justify-center shrink-0"><Sparkles size={20} /></div>
                        <div className="bg-stone-100 dark:bg-gray-700 p-3 rounded-lg"><Loader2 className="animate-spin text-purple-500" /></div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-stone-200 dark:border-gray-700 flex items-center gap-3">
                <Input 
                    type="text" 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)} 
                    placeholder="Ask Sparky anything..." 
                    className="flex-grow bg-stone-100 dark:bg-gray-700 border-stone-200 dark:border-gray-600 rounded-full px-4" 
                    disabled={isSending} 
                />
                <Button 
                    type="submit" 
                    size="icon"
                    className="rounded-full"
                    isLoading={isSending} 
                    disabled={!newMessage.trim()}
                >
                    <Send size={20} />
                </Button>
            </form>
        </div>
    );
}
