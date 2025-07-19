/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { WorkshopEditorView } from './WorkshopEditorView';
import { Send, MessageSquare, LayoutTemplate, Trash2, Sparkles, Pencil, RefreshCw, Square, ThumbsUp, ThumbsDown, Search, X, Copy, Pin, PinOff, Link as LinkIcon, Cpu } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '../firebase';
import { getFirestore, collection, addDoc, query, orderBy, getDocs, Timestamp, serverTimestamp, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import type { Project } from '../types';

interface ChatMessage {
  id?: string;
  author: 'user' | 'sparky';
  text: string;
  timestamp?: Timestamp;
  feedback?: 'like' | 'dislike' | null;
  tokenCount?: number;
  isPinned?: boolean;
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

interface ChatPanelProps {
  project: Project;
}

/**
 * A component to highlight search query matches within a text.
 */
const HighlightMatches: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  if (!query.trim()) {
    return <>{text}</>;
  }
  // Using a case-insensitive regex to split the text
  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-yellow-200 text-black rounded-sm px-0.5">
            {part}
          </mark>
        ) : ( part )
      )}
    </>
  );
};

/**
 * The main chat panel component for interacting with Sparky.
 */
const ChatPanel: React.FC<ChatPanelProps> = ({ project }) => {
  const { setInfoMessage } = useAppContext();
  const [userInput, setUserInput] = useState('');
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const streamingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const SUGGESTED_PROMPTS = [
    "Suggest 3 ideas for a new workshop about space.",
    "Write a short, engaging description for this project.",
    "Create a 2-question quiz about the project's topic.",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const { pinnedMessages, regularConversation } = useMemo(() => {
    const pinned = conversation.filter(msg => msg.isPinned);
    const regular = conversation.filter(msg => !msg.isPinned);
    return { pinnedMessages: pinned, regularConversation: regular };
  }, [conversation]);

  const filteredConversation = useMemo(() => {
    if (!searchQuery) {
      return regularConversation;
    }
    // Also search in pinned messages and show them if they match
    const matchingPinned = pinnedMessages.filter(msg => msg.text.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchingRegular = regularConversation.filter(msg =>
      msg.text.toLowerCase().includes(searchQuery.toLowerCase()) || (pinnedMessages.some(p => p.id === msg.id) && matchingPinned.some(mp => mp.id === msg.id))
    );
    return [...matchingPinned, ...matchingRegular];
  }, [conversation, searchQuery]);

  useEffect(() => {
    const fetchConversation = async () => {
      if (!project.id) return;
      setIsHistoryLoading(true);
      const db = getFirestore(app);
      const conversationRef = collection(db, 'projects', project.id, 'conversation');
      const q = query(conversationRef, orderBy('timestamp', 'asc'));
      
      try {
        const querySnapshot = await getDocs(q);
        const history = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<ChatMessage, 'id'>)
        }));

        if (history.length > 0) {
          setConversation(history);
        } else {
          setConversation([
            {
              author: 'sparky',
              text: `Hello! I'm Sparky. Let's start creating for your project "${project.title}". What's our first step?`,
              timestamp: Timestamp.now()
            }
          ]);
        }
      } catch (error) {
        console.error("Error fetching conversation history:", error);
      } finally {
        setIsHistoryLoading(false);
      }
    };

    fetchConversation();
  }, [project.id, project.title]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation, isLoading]);

  // Effect to handle scrolling to a shared message link
  useEffect(() => {
    if (isHistoryLoading) return; // Wait for conversation to load

    const urlParams = new URLSearchParams(window.location.search);
    const messageIdFromUrl = urlParams.get('messageId');

    if (messageIdFromUrl) {
      setHighlightedMessageId(messageIdFromUrl);
      const messageElement = document.getElementById(`message-${messageIdFromUrl}`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      // Clean the URL after scrolling
      const url = new URL(window.location.href);
      url.searchParams.delete('messageId');
      window.history.replaceState({}, '', url);

      // Remove the highlight after a few seconds
      setTimeout(() => setHighlightedMessageId(null), 3000);
    }
  }, [isHistoryLoading]); // Run only once after history is loaded

  const getSparkyResponse = async (prompt: string): Promise<{ text: string; tokenCount: number }> => {
    try {
      const functions = getFunctions(app);
      const askSparkySimpleCallable = httpsCallable(functions, 'askSparkySimple');
      const response = await askSparkySimpleCallable({
        prompt,
        projectContext: {
          title: project.title,
          description: project.description,
        },
      });
      const data = response.data as { text: string; tokenCount: number };
      return { text: data.text, tokenCount: data.tokenCount || 0 };
    } catch (error) {
      console.error("Error calling Firebase Function:", error);
      return { text: "Sorry, I couldn't connect to the backend. Please check the console for errors.", tokenCount: 0 };
    }
  };

  const saveMessage = async (message: Omit<ChatMessage, 'timestamp' | 'id'>): Promise<string | null> => {
    if (!project.id) return null;
    const db = getFirestore(app);
    const conversationRef = collection(db, 'projects', project.id, 'conversation');
    try {
      const docRef = await addDoc(conversationRef, {
        ...message,
        timestamp: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error("Error saving message to Firestore:", error);
      return null;
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!project.id || !messageId) return;
    const db = getFirestore(app);
    const messageRef = doc(db, 'projects', project.id, 'conversation', messageId);
    try {
      await deleteDoc(messageRef);
      setConversation(prev => prev.filter(msg => msg.id !== messageId));
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const handleStartEdit = (message: ChatMessage) => {
    if (!message.id) return;
    setEditingMessageId(message.id);
    setEditingText(message.text);
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditingText('');
  };

  const handleSaveEdit = async () => {
    if (!editingMessageId || !project.id) return;
    const db = getFirestore(app);
    const messageRef = doc(db, 'projects', project.id, 'conversation', editingMessageId);
    try {
      await updateDoc(messageRef, { text: editingText });
      setConversation(prev =>
        prev.map(msg => (msg.id === editingMessageId ? { ...msg, text: editingText } : msg))
      );
      handleCancelEdit();
    } catch (error) {
      console.error("Error updating message:", error);
    }
  };

  const handleStopGeneration = () => {
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
      streamingIntervalRef.current = null;

      // Find the message that was being streamed and save its partial content
      const lastMessage = conversation[conversation.length - 1];
      if (lastMessage && lastMessage.author === 'sparky' && lastMessage.id) {
        const db = getFirestore(app);
        const messageRef = doc(db, 'projects', project.id, 'conversation', lastMessage.id);
        updateDoc(messageRef, { text: lastMessage.text }).catch(err => console.error("Failed to update partial message in DB", err));
      }

      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId: string, feedback: 'like' | 'dislike') => {
    if (!project.id || !messageId) return;

    const message = conversation.find(msg => msg.id === messageId);
    if (message?.feedback) return; // Prevent re-submitting feedback

    const db = getFirestore(app);
    const messageRef = doc(db, 'projects', project.id, 'conversation', messageId);

    try {
      await updateDoc(messageRef, { feedback });
      setConversation(prev =>
        prev.map(msg => (msg.id === messageId ? { ...msg, feedback } : msg))
      );
    } catch (error) {
      console.error("Error saving feedback:", error);
    }
  };

  const handleCopyMessage = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy).then(() => {
      setInfoMessage('Message copied to clipboard!');
    }).catch(err => {
      // In a real app, you might want to use the ErrorBar for this
      console.error('Failed to copy text: ', err);
    });
  };

  const handleTogglePinMessage = async (messageId: string, currentPinState: boolean) => {
    if (!project.id || !messageId) return;
    const db = getFirestore(app);
    const messageRef = doc(db, 'projects', project.id, 'conversation', messageId);

    try {
      const newPinState = !currentPinState;
      await updateDoc(messageRef, { isPinned: newPinState });
      setConversation(prev =>
        prev.map(msg => (msg.id === messageId ? { ...msg, isPinned: newPinState } : msg))
      );
    } catch (error) {
      console.error("Error updating pin state:", error);
    }
  };

  const handleShareMessage = (messageId?: string) => {
    if (!messageId) return;
    // Construct a clean URL without existing query params, then add our own.
    const url = new URL(window.location.origin);
    url.searchParams.set('view', 'workshop-editor');
    url.searchParams.set('projectId', project.id);
    url.searchParams.set('messageId', messageId);
    
    navigator.clipboard.writeText(url.toString()).then(() => {
      setInfoMessage('Shareable link copied to clipboard!');
    });
  };

  const streamTextIntoMessage = (messageId: string, textToStream: string, onComplete: () => void) => {
    let i = 0;
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
    }
    const intervalId = setInterval(() => {
      if (i < textToStream.length) {
        setConversation(prev =>
          prev.map(msg =>
            msg.id === messageId ? { ...msg, text: textToStream.substring(0, i + 1) } : msg
          )
        );
        i++;
      } else {
        clearInterval(intervalId);
        streamingIntervalRef.current = null;
        onComplete();
      }
    }, 25);
    streamingIntervalRef.current = intervalId;
  };

  const handleRegenerateResponse = async (messageToRegenerate: ChatMessage, index: number) => {
    if (isLoading || index === 0 || !messageToRegenerate.id) return;
    const userPromptMessage = conversation[index - 1];
    if (userPromptMessage.author !== 'user') return;
    
    const originalPrompt = userPromptMessage.text;
    setIsLoading(true);
    
    setConversation(prev =>
        prev.map(msg =>
            msg.id === messageToRegenerate.id ? { ...msg, text: '' } : msg
        )
    );

    const { text: newSparkyResponseText, tokenCount: newTokenCount } = await getSparkyResponse(originalPrompt);

    streamTextIntoMessage(messageToRegenerate.id, newSparkyResponseText, () => {
        const db = getFirestore(app);
        const messageRef = doc(db, 'projects', project.id, 'conversation', messageToRegenerate.id!);
        // Also update the token count for the regenerated message
        updateDoc(messageRef, { text: newSparkyResponseText, tokenCount: newTokenCount }).catch(err => console.error("Failed to update regenerated message in DB", err));
        setIsLoading(false);
    });
  };

  const submitPrompt = async (prompt: string) => {
    const trimmedInput = prompt.trim();
    if (!trimmedInput || isLoading) return;

    setIsLoading(true);
    const userMessage: ChatMessage = { author: 'user', text: trimmedInput, timestamp: Timestamp.now() };
    setConversation(prev => [...prev, userMessage]);
    saveMessage({ author: 'user', text: trimmedInput });

    const { text: sparkyResponseText, tokenCount } = await getSparkyResponse(trimmedInput);
    
    // Create the document in Firestore first to get a real ID
    const sparkyMessageId = await saveMessage({ author: 'sparky', text: '...', tokenCount });
    if (!sparkyMessageId) {
      console.error("Failed to create placeholder message in Firestore.");
      setIsLoading(false);
      return;
    }

    const sparkyMessagePlaceholder: ChatMessage = {
      id: sparkyMessageId,
      author: 'sparky',
      text: '',
      timestamp: Timestamp.now(),
      tokenCount: tokenCount,
    };
    setConversation(prev => [...prev, sparkyMessagePlaceholder]);

    streamTextIntoMessage(sparkyMessageId, sparkyResponseText, () => {
      const db = getFirestore(app);
      const messageRef = doc(db, 'projects', project.id, 'conversation', sparkyMessageId);
      updateDoc(messageRef, { text: sparkyResponseText, tokenCount: tokenCount }).catch(err => console.error("Failed to update final message in DB", err));
      setIsLoading(false);
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPrompt(userInput);
    setUserInput('');
  };

  return (
    <div className="bg-white h-full border-r border-stone-200 flex flex-col">
      <div className="p-4 border-b border-stone-200 space-y-4">
        <h2 className="text-xl font-bold text-stone-800">Chat with Sparky</h2>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in conversation..."
            className="w-full pl-10 pr-8 py-2 border border-stone-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-sm"
          />
          {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800"><X size={16} /></button>}
        </div>
      </div>
      <div className="flex-1 p-4 space-y-4 overflow-y-auto" aria-live="polite">
        {isHistoryLoading && (
          <div className="flex justify-center items-center h-full">
            <p className="text-stone-500">Loading conversation...</p>
          </div>
        )}

        {/* Pinned Messages Section */}
        {pinnedMessages.length > 0 && (
          <div className="space-y-2 pb-4 border-b border-dashed border-stone-300">
            <h4 className="text-xs font-semibold uppercase text-stone-500 flex items-center gap-2">
              <Pin size={14} />
              Pinned Messages
            </h4>
            {pinnedMessages.map((msg) => (
              <div key={`pinned-${msg.id}`} className="bg-purple-50 p-2 rounded-lg text-sm text-purple-900 relative group">
                <p className="pr-6 truncate">{msg.text}</p>
                <button
                  onClick={() => msg.id && handleTogglePinMessage(msg.id, msg.isPinned || false)}
                  className="absolute top-1/2 right-1 -translate-y-1/2 p-1 rounded-full text-purple-500 hover:bg-purple-200"
                  aria-label="Unpin message"
                >
                  <PinOff size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Regular Conversation */}
        {(searchQuery ? filteredConversation : regularConversation).map((msg, index) => (
          <div key={msg.id || index} className="w-full">
            {editingMessageId === msg.id ? (
              <div className="p-2 bg-stone-50 rounded-lg border border-purple-300">
                <textarea
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  className="w-full p-2 border rounded-md bg-white focus:ring-purple-500 focus:border-purple-500"
                  rows={3}
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button onClick={handleCancelEdit} className="px-3 py-1 text-sm text-stone-600 hover:bg-stone-200 rounded-md">Cancel</button>
                  <button onClick={handleSaveEdit} className="px-3 py-1 text-sm text-white bg-purple-600 hover:bg-purple-700 rounded-md">Save</button>
                </div>
              </div>
            ) : (
              <div id={`message-${msg.id}`} className={`relative group flex items-center w-full p-1 rounded-lg transition-colors duration-1000 ${highlightedMessageId === msg.id ? 'bg-purple-100' : 'bg-transparent'}`}>
                <div className={`flex items-start gap-2.5 w-full ${msg.author === 'user' ? 'justify-end' : ''}`}>
                  {msg.author === 'sparky' && (
                    <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center font-bold text-purple-700 flex-shrink-0">S</div>
                  )}
                  <div className="flex flex-col gap-1 w-full max-w-[320px]">
                    <div className={`flex items-center space-x-2 rtl:space-x-reverse ${msg.author === 'user' ? 'justify-end' : ''}`}>
                      <span className="text-sm font-semibold text-gray-900">{msg.author === 'sparky' ? 'Sparky' : 'You'}</span>
                    </div>
                    <div className={`flex flex-col leading-1.5 p-4 border-gray-200 ${msg.author === 'sparky' ? 'bg-gray-100 rounded-e-xl rounded-es-xl' : 'bg-purple-600 text-white rounded-s-xl rounded-ee-xl'}`}>
                      <p className="text-sm font-normal whitespace-pre-wrap">
                        <HighlightMatches text={msg.text} query={searchQuery} />
                      </p>
                      {msg.author === 'sparky' && msg.tokenCount && msg.tokenCount > 0 && (
                        <span className="text-xs text-stone-500 mt-2 pt-2 border-t border-stone-200 flex items-center gap-1.5">
                          <Cpu size={12} />
                          {msg.tokenCount} Tokens
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`absolute top-1/2 -translate-y-1/2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ${msg.author === 'user' ? 'left-0' : 'right-0'}`}>
                  <button onClick={() => msg.id && handleTogglePinMessage(msg.id, msg.isPinned || false)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700" aria-label={msg.isPinned ? "Unpin message" : "Pin message"}>
                    {msg.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
                  </button>
                  {msg.author === 'user' && <button onClick={() => handleStartEdit(msg)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700" aria-label="Edit message"><Pencil size={14} /></button>}
                  {msg.author === 'sparky' && index > 0 && !isLoading && (
                    <>
                    <button onClick={() => msg.id && handleFeedback(msg.id, 'like')} className={`p-1 rounded-full text-stone-400 hover:bg-stone-200 ${msg.feedback === 'like' ? 'text-green-600' : 'hover:text-stone-700'}`} aria-label="Like response" disabled={!!msg.feedback}>
                      <ThumbsUp size={14} />
                    </button>
                    <button onClick={() => msg.id && handleFeedback(msg.id, 'dislike')} className={`p-1 rounded-full text-stone-400 hover:bg-stone-200 ${msg.feedback === 'dislike' ? 'text-red-600' : 'hover:text-stone-700'}`} aria-label="Dislike response" disabled={!!msg.feedback}>
                      <ThumbsDown size={14} />
                    </button>
                    <button onClick={() => handleRegenerateResponse(msg, index)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700" aria-label="Regenerate response">
                      <RefreshCw size={14} />
                    </button>
                    <button onClick={() => handleShareMessage(msg.id)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700" aria-label="Share message"><LinkIcon size={14} /></button>
                    </>
                  )}
                  <button onClick={() => handleCopyMessage(msg.text)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-stone-700" aria-label="Copy message"><Copy size={14} /></button>
                  <button onClick={() => msg.id && handleDeleteMessage(msg.id)} className="p-1 rounded-full text-stone-400 hover:bg-stone-200 hover:text-red-600" aria-label="Delete message"><Trash2 size={14} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && <ThinkingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {!isLoading && conversation.length < 4 && (
        <div className="p-4 border-t border-stone-200">
          <h4 className="text-sm font-semibold text-stone-600 mb-3 flex items-center gap-2">
            <Sparkles size={16} className="text-purple-500" />
            Try asking...
          </h4>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => submitPrompt(prompt)}
                className="text-sm bg-purple-50 text-purple-700 px-3 py-1.5 rounded-lg hover:bg-purple-100 transition-colors text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-stone-200 bg-white">
        {isLoading ? (
          <button onClick={handleStopGeneration} className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-100 transition-colors">
            <Square size={16} className="text-red-500" />
            Stop Generating
          </button>
        ) : (
          <form onSubmit={handleFormSubmit}>
            <div className="relative">
              <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} className="w-full p-3 pr-12 border border-stone-300 rounded-lg focus:ring-purple-500 focus:border-purple-500" placeholder="Ask Sparky..." disabled={isLoading} />
              <button type="submit" className="absolute inset-y-0 right-0 flex items-center px-4 text-stone-500 hover:text-purple-600 disabled:opacity-50" disabled={isLoading}>
                <Send size={20} />
              </button>
            </div>
          </form>
        )}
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
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (!currentProject) {
    return <div className="p-8">No project selected. Please go back to the dashboard.</div>;
  }

  if (isDesktop) {
    return (
      <div className="flex h-full bg-stone-100">
        <div className="w-1/3 min-w-[350px] max-w-[500px] flex-shrink-0"><ChatPanel project={currentProject} /></div>
        <div className="flex-1 overflow-y-auto"><WorkshopEditorView project={currentProject} /></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-stone-100">
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chat' && <ChatPanel project={currentProject} />}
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
