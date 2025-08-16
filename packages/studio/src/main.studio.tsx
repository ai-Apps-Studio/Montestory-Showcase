import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { AppStudio } from './App.studio';
import '@/shared/styles/main.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element for Studio');

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <AppStudio />
  </StrictMode>,
);