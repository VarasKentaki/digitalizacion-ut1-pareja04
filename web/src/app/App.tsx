import { lazy, Suspense } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { ContentProvider } from '../contexts/ContentContext'
import { ThemeProvider } from '../contexts/ThemeContext'
import { useContent } from '../contexts/useContent'
import SiteShell from '../components/layout/SiteShell'

const DocsPage = lazy(() => import('../components/docs/DocsPage'))
const DownloadsPage = lazy(() => import('../components/downloads/DownloadsPage'))
const HomePage = lazy(() => import('../components/home/HomePage'))
const ModelViewer = lazy(() => import('../components/viewer/ModelViewer'))
const MonitorPage = lazy(() => import('../components/monitor/MonitorPage'))

function ContentUnavailable() {
  const { loading, error } = useContent()
  if (loading) return <p className="page-content docs-message">Preparando el índice del proyecto…</p>
  return (
    <div className="page-content docs-message" role="alert">
      <h1>No se pudo abrir el contenido.</h1>
      <p>{error ?? 'El índice del sitio no está disponible.'}</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  )
}

function AppRoutes() {
  const { loading, error } = useContent()
  return (
    <SiteShell>
      <Suspense fallback={<p className="page-content docs-message" role="status">Abriendo la sección…</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/docs" element={loading || error ? <ContentUnavailable /> : <DocsPage />} />
          <Route path="/docs/:unitId" element={loading || error ? <ContentUnavailable /> : <DocsPage />} />
          <Route path="/downloads" element={loading || error ? <ContentUnavailable /> : <DownloadsPage />} />
          <Route path="/lab" element={loading || error ? <ContentUnavailable /> : <ModelViewer />} />
          <Route path="/monitor" element={loading || error ? <ContentUnavailable /> : <MonitorPage />} />
          <Route path="*" element={<div className="page-content docs-message"><h1>Página no encontrada.</h1><Link to="/">Volver al inicio</Link></div>} />
        </Routes>
      </Suspense>
    </SiteShell>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ThemeProvider>
        <ContentProvider>
          <AppRoutes />
        </ContentProvider>
      </ThemeProvider>
    </HashRouter>
  )
}
