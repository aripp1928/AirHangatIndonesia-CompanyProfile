import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';

import './styles/index.css';
import App from './App.jsx';
import AppErrorBoundary from './presentation/components/ui/AppErrorBoundary.jsx';
import AuthProvider from './presentation/providers/AuthProvider.jsx';
import ContentProvider from './presentation/providers/ContentProvider.jsx';
import ToastProvider from './presentation/providers/ToastProvider.jsx';

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || undefined;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <AuthProvider>
        <ContentProvider>
          <ToastProvider>
            <AppErrorBoundary>
              <App />
            </AppErrorBoundary>
          </ToastProvider>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
