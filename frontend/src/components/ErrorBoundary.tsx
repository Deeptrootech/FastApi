import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <section className="panel empty" role="alert"><h1>This page couldn’t load</h1><p>Please reload to try again.</p><button onClick={() => window.location.reload()}>Reload page</button></section>;
    return this.props.children;
  }
}
