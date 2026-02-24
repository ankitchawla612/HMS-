
"use client"

import React, { Component, ErrorInfo, ReactNode } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"

interface Props {
    children?: ReactNode
    fallback?: ReactNode
}

interface State {
    hasError: boolean
    error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    }

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo)
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="flex h-[50vh] w-full flex-col items-center justify-center p-8 text-center" role="alert">
                    <div className="mb-4 rounded-full bg-red-50 p-4 text-red-500">
                        <AlertCircle size={48} />
                    </div>
                    <h2 className="mb-2 text-2xl font-serif font-bold text-[#2D2D2D]">Something went wrong</h2>
                    <p className="mb-6 max-w-md text-muted">
                        We encountered an unexpected error. Our team has been notified.
                        {this.state.error && <span className="block mt-2 text-xs font-mono bg-gray-100 p-2 rounded text-left overflow-auto max-h-32">{this.state.error.message}</span>}
                    </p>
                    <button
                        onClick={() => {
                            this.setState({ hasError: false, error: null });
                            window.location.reload();
                        }}
                        className="flex items-center gap-2 rounded-xl bg-[#2D2D2D] px-6 py-3 text-sm font-bold text-white hover:bg-black transition-all shadow-lg shadow-black/10"
                    >
                        <RefreshCw size={16} />
                        Reload Application
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}
