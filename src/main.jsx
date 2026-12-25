import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';

import './styles/index.css';
import App from './App.jsx';
import AuthProvider from './presentation/providers/AuthProvider.jsx';
import ContentProvider from './presentation/providers/ContentProvider.jsx';
import ToastProvider from './presentation/providers/ToastProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ContentProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
