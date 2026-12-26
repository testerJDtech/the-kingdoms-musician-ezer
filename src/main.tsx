import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import './design/tokens.css';
import './design/base.css';
import './design/components.css';
import './design/layout.css';
import './design/music.css';
import './design/pages.css';
import './design/print.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
