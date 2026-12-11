import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-red-100 text-red-700">
              <AlertTriangle size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-500">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="btn-primary mt-6 w-full"
            >
              <RotateCcw size={16} />
              Return to home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
