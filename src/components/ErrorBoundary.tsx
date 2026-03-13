import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '16px', 
          border: '1px solid var(--border-color)', 
          borderRadius: '12px', 
          textAlign: 'center',
          color: 'var(--text-secondary)',
          background: 'var(--bg-dim)',
          margin: '16px 0'
        }}>
          Embed failed to load. Try refreshing.
        </div>
      );
    }

    return this.props.children;
  }

  // Allow resetting error on props change
  componentDidUpdate() {
    if (this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
}

export default ErrorBoundary;
