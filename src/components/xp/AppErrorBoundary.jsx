import React from 'react';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMsg: error?.message || 'Unexpected application exception.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="fixed inset-0 z-[120] bg-[#0000AA] text-white font-mono flex items-center justify-center p-6 sm:p-12"
        >
          <div className="w-full max-w-2xl space-y-6 text-sm sm:text-base leading-relaxed">
            <div className="flex justify-center">
              <span className="px-3 py-0.5 bg-[#AAAAAA] text-[#0000AA] font-bold">Windows</span>
            </div>
            <p>A fatal exception 0E has occurred in MyPortfolio_OS UI runtime.</p>
            <p className="text-[#E2E8FF]">Error: 0E : 016F : BFF9B3D4</p>
            <p className="text-xs sm:text-sm text-white/80">{this.state.errorMsg}</p>
            <div className="flex justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMsg: '' });
                  window.location.href = '/';
                }}
                className="px-4 py-2 border border-white/80 bg-[#0000CC] hover:bg-white hover:text-[#0000AA] text-xs sm:text-sm font-bold transition-colors"
              >
                Reset &amp; Return to Desktop
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default AppErrorBoundary;
