import React, { useState, useEffect } from 'react';

import ChatPanel from '/src/components/ChatPanel/ChatPanel';
import CanvasPanel from '/src/components/CanvasPanel/CanvasPanel';
interface LayoutProps {
  children: React.ReactNode;
}

const MOBILE_BREAKPOINT = 768; // Define a breakpoint for mobile view

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    window.addEventListener('resize', handleResize);

    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Empty dependency array means this effect runs only once on mount and cleans up on unmount

  return (
    <div className="app-layout">
      {isMobile ? (
        <div className="mobile-tabs">
          <div className="tab-buttons">
            <button
              className={activeTab === 'chat' ? 'active' : ''}
              onClick={() => setActiveTab('chat')}
            >
              Chat
            </button>
            <button
              className={activeTab === 'canvas' ? 'active' : ''}
              onClick={() => setActiveTab('canvas')}
            >
              Canvas
            </button>
          </div>
          <div className="tab-content">
            {activeTab === 'chat' && <ChatPanel />}
            {activeTab === 'canvas' && <CanvasPanel>{children}</CanvasPanel>}
          </div>
        </div>
      ) : (
        <div className="desktop-layout">
          <div className="chat-panel">{/* Chat Content */}</div>
          <div className="canvas-panel">{children}</div>
          <ChatPanel />
          <CanvasPanel>{children}</CanvasPanel>
        </div>
      )}
    </div>
  );
};

export default Layout;