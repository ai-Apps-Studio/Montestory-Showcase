import React from 'react';

const ChatPanel: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flexGrow: 1, overflowY: 'auto', padding: '10px' }}>
        {/* Message display area */}
        <p>Hello! I am Sparky, your AI assistant. How can I help you today?</p>
      </div>
      <div style={{ padding: '10px', borderTop: '1px solid #ccc' }}>
        <input type="text" placeholder="Type your message here..." style={{ width: '100%', padding: '8px' }} />
      </div>
    </div>
  );
};

export default ChatPanel;