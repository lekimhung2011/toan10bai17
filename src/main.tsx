import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { runLatexToSpeechTests } from './utils/latexToSpeech.test';

if (import.meta.env.DEV) {
  runLatexToSpeechTests();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
