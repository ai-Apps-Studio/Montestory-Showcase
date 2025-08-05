import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { SparklesApp } from './SparklesApp';
import './index.css';
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <SparklesApp />
    </StrictMode>,
);
