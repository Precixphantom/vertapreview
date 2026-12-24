import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import './theme/tokens.css';
import './components/ui.css';
import AuthProvider from './components/auth/AuthProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* Shares login information with the whole app */}
      <AuthProvider>
        <App />
        </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);