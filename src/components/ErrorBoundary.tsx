import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1218] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#121C25] border border-white/10 rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                Zuya Football Manager Error
              </h1>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              A synchronization or runtime issue interrupted the session. Your latest valid progress remains protected.
            </p>
            <div className="bg-[#0B1218] border border-white/8 rounded-lg p-3 text-xs font-mono-num text-slate-400 break-words max-h-40 overflow-auto">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Manager
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
