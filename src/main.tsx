import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { BootstrapError } from './components/bootstrap-error';
import { AUTH_CONFIG } from './config/auth';
import { initializeAuth } from './infra/auth-bootstrap';

import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found.');
}

const root = createRoot(rootElement);

function renderApplication() {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

function renderBootstrapError() {
  root.render(
    <BootstrapError message="Authentication service unavailable. Please try again later." />,
  );
}

async function bootstrap(): Promise<void> {
  try {
    await initializeAuth(AUTH_CONFIG.mode);
    renderApplication();
  } catch (error: unknown) {
    console.error('Critical authentication initialization failure:', error);
    renderBootstrapError();
  }
}

void bootstrap();
