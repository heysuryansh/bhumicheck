import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { savedLanguage, setLanguage } from './lib/i18n.js';
import { linkLanguage } from './lib/link.js';
import './styles.css';

// The reader's own choice first, then the language of the link they were sent. If Hindi does not load, English shows.
setLanguage(savedLanguage() || linkLanguage() || 'en').catch(e => console.error(e)).then(() => {
  createRoot(document.getElementById('root')).render(
    <React.StrictMode><App /></React.StrictMode>
  );
});
