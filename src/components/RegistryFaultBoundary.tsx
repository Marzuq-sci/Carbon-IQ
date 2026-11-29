"use client";

import React from "react";

interface Props {
  moduleName: string;
  storageKeysToClear?: string[];
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export default class RegistryFaultBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected runtime fault isolated.",
    };
  }

  componentDidCatch() {
    // Defect confined to this module boundary; parent shell stays operational
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  handleResetModuleCache = () => {
    try {
      for (const key of this.props.storageKeysToClear || []) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage restrictions
    }
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="ciq-card" role="alert">
          <div className="ciq-header">
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Fault Confined · Registry Safe</span>
            </div>
            <h2 className="ciq-title">{this.props.moduleName} Isolated</h2>
            <p className="ciq-subtitle">
              A runtime defect was contained inside this module so the rest of CarbonIQ remains online and uncorrupted.
            </p>
          </div>
          <div className="ciq-body">
            <p className="ciq-note" style={{ marginBottom: 12 }}>
              Diagnostic detail: {this.state.errorMessage}
            </p>
            <div className="ciq-action-row" style={{ marginTop: 0 }}>
              <button type="button" className="ciq-btn-primary" style={{ width: "auto" }} onClick={this.handleRetry}>
                Reload Module
              </button>
              {this.props.storageKeysToClear && this.props.storageKeysToClear.length > 0 && (
                <button type="button" className="ciq-btn-outline" onClick={this.handleResetModuleCache}>
                  Reset Corrupted Module Cache
                </button>
              )}
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
