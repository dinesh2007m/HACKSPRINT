import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export class ChartErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Analytics chart render error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div 
          role="alert" 
          aria-live="polite"
          className="w-full bg-white border border-gov-slate-200 rounded-gov p-6 text-center flex flex-col items-center justify-center gap-3 my-2"
        >
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-gov-slate-900">Visualization Temporarily Unavailable</h4>
            <p className="text-xs text-gov-slate-500 mt-1 max-w-md">
              Unable to render the chart data cleanly. You can retry loading or view tabular data below.
            </p>
          </div>
          <button
            onClick={this.handleRetry}
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gov-slate-100 hover:bg-gov-slate-200 text-gov-slate-800 text-xs font-semibold rounded-gov border border-gov-slate-300 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Loading</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
