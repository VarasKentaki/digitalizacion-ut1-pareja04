import { useMemo, useState } from 'react'
import { Download, ExternalLink, FileArchive, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { publicUrl } from '../../services/contentRepository'
import type { DownloadResource } from '../../types/content'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function ResourceRow({ resource, editorUrl }: { resource: DownloadResource; editorUrl: string }) {
  const isMakeCode = resource.category === 'MakeCode'
  return (
    <li className="download-item">
      <div className="download-item__name">
        <FileArchive size={19} aria-hidden="true" />
        <div>
          <strong>{resource.name}</strong>
          <small>{resource.id}</small>
        </div>
      </div>
      <span className="download-item__meta">{resource.extension.toUpperCase()}</span>
      <span className="download-item__meta">{formatBytes(resource.size)}</span>
      <div className="download-item__actions">
        <a className="download-action" href={publicUrl(resource.path)} download={resource.name}>
          <Download size={15} aria-hidden="true" /> Descargar
        </a>
        <a className="text-link" href={resource.sourceUrl} target="_blank" rel="noreferrer">
          GitHub <ExternalLink size={13} aria-hidden="true" />
        </a>
        {isMakeCode && (
          <a className="text-link" href={editorUrl} target="_blank" rel="noreferrer">
            Editor <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
      </div>
    </li>
  )
}

export default function DownloadsPage() {
  const { manifest } = useContent()
  const [query, setQuery] = useState('')
  const editorUrl = manifest?.makeCodeEditorUrl ?? 'https://makecode.microbit.org/'

  const groups = useMemo(() => {
    if (!manifest) return []
    const filtered = manifest.resources.filter((resource) =>
      `${resource.name} ${resource.id} ${resource.category} ${resource.extension}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()),
    )
    const byCategory = new Map<string, DownloadResource[]>()
    for (const resource of filtered) {
      const current = byCategory.get(resource.category) ?? []
      current.push(resource)
      byCategory.set(resource.category, current)
    }
    return [...byCategory.entries()].sort(([left], [right]) => left.localeCompare(right))
  }, [manifest, query])

  if (!manifest) return null

  return (
    <div className="page-content downloads-page">
      <header className="page-intro">
        <div>
          <h1>Recursos del proyecto.</h1>
          <p>Archivos originales sincronizados desde el repositorio en cada compilación.</p>
        </div>
        <Link to="/docs">Consultar documentación</Link>
      </header>

      <div className="downloads-toolbar">
        <label className="search-field download-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Buscar recursos</span>
          <input
            type="search"
            placeholder="Buscar por nombre, tipo o carpeta…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span className="resource-count">{manifest.resources.length} recursos disponibles</span>
      </div>

      {groups.length === 0 && <p className="empty-state">No se encontraron recursos para esa búsqueda.</p>}
      {groups.map(([category, resources]) => (
        <section className="download-group" key={category}>
          <header>
            <h2>{category}</h2>
            <span>{resources.length} archivos</span>
          </header>
          <ul className="download-list">
            {resources.map((resource) => <ResourceRow key={resource.id} resource={resource} editorUrl={editorUrl} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}
