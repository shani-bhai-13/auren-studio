
import { RouterProvider } from 'react-router-dom'
import router from './app/router'
import './App.css'
import { ToastProvider } from './contexts/ToastContext'
import AppErrorBoundary from './components/shared/AppErrorBoundary'

function App() {
  return <AppErrorBoundary><ToastProvider><RouterProvider router={router} /></ToastProvider></AppErrorBoundary>
}

export default App
