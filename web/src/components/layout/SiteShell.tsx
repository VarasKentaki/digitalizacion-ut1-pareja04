import { Activity, BookOpen, Boxes, Download, Moon, Sun } from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useTheme } from '../../contexts/useTheme'
import { useContent } from '../../contexts/useContent'

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dracula'

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={`Cambiar al tema ${isDark ? 'artesanal' : 'oscuro Dracula'}`}
      onClick={toggleTheme}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      <span>{isDark ? 'Artesanal' : 'Dracula'}</span>
    </button>
  )
}

export default function SiteShell({ children }: PropsWithChildren) {
  const { manifest } = useContent()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link className="wordmark" to="/" aria-label="Quesería Montes de Zamora, inicio">
            <span>Montes de Zamora</span>
          </Link>
          <nav className="site-nav" aria-label="Navegación principal">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/docs">
              <BookOpen size={16} aria-hidden="true" />
              Documentación
            </NavLink>
            <NavLink to="/downloads">
              <Download size={16} aria-hidden="true" />
              Descargas
            </NavLink>
            <NavLink to="/lab">
              <Boxes size={16} aria-hidden="true" />
              Laboratorio 3D
            </NavLink>
            <NavLink to="/monitor">
              <Activity size={16} aria-hidden="true" />
              Monitor UT3
            </NavLink>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="main-content">
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <Link className="wordmark" to="/">
              <span>Montes de Zamora</span>
            </Link>
            <p className="site-footer__credits">
              Proyecto integrador de Industria 4.0 e IoT, Pareja 04
            </p>
          </div>
          <nav className="site-footer__links" aria-label="Enlaces del proyecto">
            <a href={manifest?.repositoryUrl ?? 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04'} target="_blank" rel="noreferrer">
              Repositorio original
            </a>
            <a href="https://makecode.microbit.org/" target="_blank" rel="noreferrer">
              Editor MakeCode
            </a>
            <Link to="/docs/proyecto">README del proyecto</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
