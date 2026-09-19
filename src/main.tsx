import { registerSW } from 'virtual:pwa-register';

if (typeof window !== 'undefined') {
  // Catch and suppress non-fatal cross-origin "Script error."
  window.addEventListener('error', (event) => {
    if (event.message === 'Script error.' || event.message?.includes('Script error')) {
      console.warn('Suppressed cross-origin script error:', event);
      event.preventDefault();
      return true;
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.message === 'Script error.' || String(event.reason)?.includes('Script error')) {
      event.preventDefault();
    }
  });

  if ('serviceWorker' in navigator) {
    try {
      registerSW({ immediate: true });
    } catch (e) {
      console.warn('Service worker registration bypassed:', e);
    }
  }
}

import React, { Component, ErrorInfo, ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import './index.css';

interface Props {
  children?: ReactNode;
}
interface State {
  hasError: boolean;
  error: Error | null;
}
class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };
  public static getDerivedStateFromError(error: Error): State {
    if (error?.message === 'Script error.') {
      return { hasError: false, error: null };
    }
    return { hasError: true, error };
  }
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }
  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-white p-4">
          <div className="bg-red-900/20 border border-red-500/50 p-6 rounded-xl max-w-md w-full">
            <h2 className="text-xl font-bold text-red-500 mb-4">حدث خطأ غير متوقع</h2>
            <p className="text-sm text-red-200 mb-4">{this.state.error?.message}</p>
            <button
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg w-full transition-colors"
              onClick={() => window.location.reload()}
            >
              تحديث الصفحة
            </button>
          </div>
        </div>
      );
    }
    return (this as any).props.children;
  }
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
);

