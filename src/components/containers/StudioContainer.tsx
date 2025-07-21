/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthenticatedLayout } from '../layout/AuthenticatedLayout';
import { MessageSquare, LayoutDashboard } from 'lucide-react';

/**
 * Container for the main studio/workspace view.
 * Implements the responsive "Gemini Canvas" layout:
 * - Mobile: Tab-based navigation (Chat / Canvas).
 * - Desktop: Side-by-side panels.
 */
export function StudioContainer() {
  const [activeView, setActiveView] = useState<'chat' | 'canvas'>('chat');

  // Reusable panel components for Chat and Canvas
  const ChatPanel = () => (
    <div className="p-4 h-full flex flex-col bg-white dark:bg-gray-800">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Chat</h2>
      <div className="flex-1 bg-stone-100 dark:bg-gray-700/50 rounded-lg p-4">
        <p className="text-gray-500 dark:text-gray-400">Chat interface will be here.</p>
      </div>
    </div>
  );

  const CanvasPanel = () => (
    <div className="p-4 h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Canvas</h2>
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-lg p-4 border border-stone-200 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">Canvas/Editor interface will be here.</p>
      </div>
    </div>
  );

  // Reusable tab component for mobile navigation
  const MobileTab = ({ view, label, icon }: { view: 'chat' | 'canvas', label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`flex-1 flex flex-col items-center justify-center p-2 text-sm transition-colors ${
        activeView === view
          ? 'text-purple-600 dark:text-purple-400'
          : 'text-gray-500 dark:text-gray-400 hover:bg-stone-100 dark:hover:bg-gray-700'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <AuthenticatedLayout>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop Layout (md and up) */}
        <div className="hidden md:flex flex-1 overflow-hidden">
          <div className="w-full md:w-1/3 lg:w-1/4 border-r border-stone-200 dark:border-gray-700">
            <ChatPanel />
          </div>
          <div className="flex-1">
            <CanvasPanel />
          </div>
        </div>

        {/* Mobile Layout (sm) */}
        <div className="md:hidden flex-1 flex flex-col overflow-y-auto bg-white dark:bg-gray-800">
          {activeView === 'chat' ? <ChatPanel /> : <CanvasPanel />}
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden border-t border-stone-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="flex justify-around">
            <MobileTab view="chat" label="Chat" icon={<MessageSquare size={20} />} />
            <MobileTab view="canvas" label="Canvas" icon={<LayoutDashboard size={20} />} />
          </div>
        </nav>
      </div>
    </AuthenticatedLayout>
  );
}