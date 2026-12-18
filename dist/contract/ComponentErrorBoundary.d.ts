import { Component, type ReactNode } from 'react';
type Props = {
    children: ReactNode;
    /** Called once per caught error. */
    onCatch: (error: Error) => void;
};
type State = {
    failed: boolean;
};
/** Catches render errors in one component so a failure never takes down the whole card. Renders nothing after an error. */
export declare class ComponentErrorBoundary extends Component<Props, State> {
    state: State;
    static getDerivedStateFromError(): State;
    componentDidCatch(error: Error): void;
    render(): ReactNode;
}
export {};
//# sourceMappingURL=ComponentErrorBoundary.d.ts.map