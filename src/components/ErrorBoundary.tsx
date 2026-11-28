import React from 'react';

interface ErrorBoundaryProps {
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#08163b] px-6 text-center text-[#f8fafc]">
          <h1 className="font-display text-2xl font-bold text-white">Techfest, IIT Bombay</h1>
          <p className="mt-2 max-w-md text-sm text-[#cbd5e1]">
            Display initialization encountered an unexpected state. Reload to restore the interactive 3D cosmos.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#08163b] hover:bg-[#dbeafe] transition-colors"
          >
            Reload Experience
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
