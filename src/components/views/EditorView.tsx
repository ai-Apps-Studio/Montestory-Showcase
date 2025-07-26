/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChatPanel } from '@/components/ChatPanel/ChatPanel.tsx';
import { CanvasPanel } from '@/components/CanvasPanel/CanvasPanel.tsx';
import { WorkshopEditor } from '@/components/editors/WorkshopEditor.tsx';
import { Button } from '@/components/ui/Button';

const MOBILE_BREAKPOINT = 768; // Tailwind's `md` breakpoint

/**
 * Renders the main editor view, which includes the chat panel and the workshop canvas.
 * This component manages the responsive layout, switching between tabs on mobile
 * and a side-by-side view on desktop.
 */
export function EditorView() {
  const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mobile View with Bottom Tabs
  if (isMobile) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-grow overflow-y-auto">
          {activeTab === 'chat' && <ChatPanel />}
          {activeTab === 'canvas' && <CanvasPanel><WorkshopEditor /></CanvasPanel>}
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
      <ChatPanel />
      <CanvasPanel><WorkshopEditor /></CanvasPanel>
    </div>
  );
}