import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import { SparklesPwaApp } from './App.pwa';
import '../../shared/index.css'; // Assuming a shared css file

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <SparklesPwaApp />
  </StrictMode>,
);