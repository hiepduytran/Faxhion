import React from "react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || "Unexpected error" };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            maxWidth: "560px",
            margin: "80px auto",
            padding: "32px",
            textAlign: "center",
            background: "var(--fx-surface)",
            border: "1px solid var(--fx-border)",
            borderRadius: "12px",
          }}
        >
          <h2>Something went wrong</h2>
          <p style={{ color: "var(--fx-muted)", marginBottom: "20px" }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            className="fx-btn-primary"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: "" });
              window.location.href = "/";
            }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
