import { Component, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  /** Called once per caught error. */
  onCatch: (error: Error) => void;
};

type State = { failed: boolean };

/** Catches render errors in one component so a failure never takes down the whole card. Renders nothing after an error. */
export class ComponentErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    this.props.onCatch(error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
