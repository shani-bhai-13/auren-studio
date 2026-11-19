import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep a diagnostic in the browser console without exposing internals in the UI.
    console.error('AUREN Studio encountered a rendering error.', error, info.componentStack)
  }

  private handleRetry = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-error-page">
          <span className="section-label">AUREN STUDIO · RECOVERY</span>
          <h1>Something interrupted the experience.</h1>
          <p>The page could not be displayed. Reload to try again.</p>
          <button type="button" className="contact-submit" onClick={this.handleRetry}>
            Reload experience <span aria-hidden="true">↗</span>
          </button>
        </main>
      )
    }

    return this.props.children
  }
}

export default AppErrorBoundary
