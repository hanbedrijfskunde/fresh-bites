import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// Self-hosted fonts (bundled by Vite, no request to Google Fonts).
import '@fontsource/leckerli-one/400.css';
import '@fontsource-variable/rubik/wght.css';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
