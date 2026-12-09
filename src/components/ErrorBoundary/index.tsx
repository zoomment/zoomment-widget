import React from 'react';

type Props = { children: React.ReactNode };
type State = { hasError: boolean };

// Keeps a widget render error from breaking the host page.
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Zoomment widget error:', error);
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
