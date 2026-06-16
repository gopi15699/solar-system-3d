import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** Catches render/WebGL errors and shows a recoverable fallback screen */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Solar System crashed:", error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-space-950 p-8 text-center">
          <h1 className="font-display text-2xl tracking-widest text-rose-400">
            HOUSTON, WE HAVE A PROBLEM
          </h1>
          <p className="max-w-md text-sm text-slate-400">
            The simulation hit an unexpected error
            {this.state.error.message ? `: ${this.state.error.message}` : "."}{" "}
            Your browser may not support WebGL 2.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-5 py-2 text-sm text-cyan-200 transition hover:bg-cyan-400/20"
          >
            Relaunch mission
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
