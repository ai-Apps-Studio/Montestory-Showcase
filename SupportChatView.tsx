/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef } from 'react';
import { db, app as firebaseApp } from './firebase';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { Loader2, Send, Sparkles, User } from 'lucide-react';

interface ChatMessage {
    id: string;
    createTime: Timestamp;
    prompt: string;
    response?: string;
    status?: {
        state: 'PROCESSING' | 'COMPLETED' | 'ERROR';
        error?: string;
    };
}

export const SupportChatView: React.FC = () => {
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [statusText, setStatusText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, 'chats', currentUser.uid, 'messages'),
            orderBy('createTime', 'asc')
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const fetchedMessages: ChatMessage[] = [];
            querySnapshot.forEach((doc) => {
                fetchedMessages.push({ id: doc.id, ...doc.data() } as ChatMessage);
            });
            setMessages(fetchedMessages);
        });

        return () => unsubscribe();
    }, [currentUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || isSending) return;

        setIsSending(true);
        setStatusText('Searching for relevant info...');
        let finalPrompt = newMessage;

        try {
            // Step 1: Call the Semantic Search extension's function
            // The function name is typically ext-<instance-id>-queryIndex.
            // Replace 'firestore-semantic-search' with your actual instance ID if different.
            const functions = getFunctions(firebaseApp);
            const queryIndex = httpsCallable(functions, 'ext-firestore-semantic-search-queryIndex');
            const result: any = await queryIndex({ query: newMessage });
            
            const searchResults = result.data.results;
            if (searchResults && searchResults.length > 0) {
                // Step 2: Augment the prompt with the search results
                const context = searchResults.map((r: any) => `Title: ${r.document.title}\nContent: ${r.document.content}`).join('\n\n---\n\n');
                finalPrompt = `Using the following context, answer the user's question. If the context doesn't contain the answer, say you couldn't find the information and answer generally.
Context:
${context}

User's Question:
${newMessage}`;
                setStatusText('Found relevant info! Generating answer...');
            } else {
                setStatusText('No specific info found. Generating a general answer...');
            }
        } catch (searchError) {
            console.warn("Semantic search failed, falling back to direct prompt:", searchError);
            setStatusText('Could not perform search. Generating a general answer...');
        }

        const messageData = {
            prompt: finalPrompt, // Use the (potentially augmented) final prompt
            createTime: serverTimestamp(),
        };

        try {
            await addDoc(collection(db, 'chats', currentUser.uid, 'messages'), messageData);
            setNewMessage('');
        } catch (error) {
            console.error("Error sending message:", error);
            // Optionally set an error message in the UI
        } finally {
            setIsSending(false);
            setStatusText('');
        }
    };

    return (
        <div className="flex flex-col h-full max-h-[calc(100vh-2rem)] p-4">
            <h2 className="text-2xl font-bold text-purple-700 mb-4 border-b pb-2">Sparky Support Chat</h2>
            <div className="flex-grow overflow-y-auto p-4 bg-slate-100 rounded-lg space-y-6">
                {messages.map(msg => (
                    <div key={msg.id}>
                        <div className="flex items-start gap-3 justify-end">
                            <p className="bg-blue-500 text-white p-3 rounded-lg max-w-lg">{msg.prompt}</p>
                            <div className="bg-blue-500 text-white rounded-full h-10 w-10 flex items-center justify-center shrink-0"><User size={20} /></div>
                        </div>
                        {msg.response || msg.status?.state === 'PROCESSING' ? (
                            <div className="flex items-start gap-3 mt-4">
                                <div className="bg-purple-500 text-white rounded-full h-10 w-10 flex items-center justify-center shrink-0"><Sparkles size={20} /></div>
                                <div className="bg-white text-stone-700 p-3 rounded-lg max-w-lg border border-stone-200">
                                    {msg.status?.state === 'PROCESSING' && !msg.response && <Loader2 className="animate-spin" />}
                                    {msg.response}
                                    {msg.status?.state === 'ERROR' && <p className="text-red-500 text-xs mt-1">Error: {msg.status.error}</p>}
                                </div>
                            </div>
                        ) : null}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-3">
                {isSending && <span className="text-xs text-stone-500 italic">{statusText}</span>}
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Ask Sparky a question..."
                    className="form-input flex-grow"
                    disabled={isSending}
                />
                <button type="submit" className="btn-primary" disabled={isSending || !newMessage.trim()}>
                    {isSending ? <Loader2 className="animate-spin" /> : <Send />}
                </button>
            </form>
        </div>
    );
};

export default SupportChatView;