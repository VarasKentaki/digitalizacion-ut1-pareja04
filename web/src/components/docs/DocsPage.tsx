import { useEffect, useMemo, useState } from 'react'
import { BookOpen, ExternalLink, Search } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { fetchDocument, getDocumentEntry } from '../../services/contentRepository'
import type { UnitEntry } from '../../types/content'
import MarkdownDocument from './MarkdownDocument'

interface LoadedDocument {
  id: string
  markdown: string
  error: string | null
}

function DocumentCatalog({ entries }: { entries: UnitEntry[] }) {
  return (
    <section className="document-catalog" aria-labelledby="catalog-heading">
      <h1 id="catalog-heading">Documentación del proyecto.</h1>
      <p className="lead">
        Cada documento se sirve desde su README original y conserva los enlaces a sus fuentes.
      </p>
      <div className="catalog-grid">
        {entries.map((entry) => (
          <Link className="catalog-entry" key={entry.id} to={`/docs/${entry.id}`}>
            <span className="catalog-entry__number">{entry.number === 0 ? '00' : `UT${entry.number}`}</span>
            <span className="catalog-entry__copy">
              <strong>{entry.title}</strong>
              <span>{entry.description}</span>
            </span>
            <BookOpen size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function DocsPage() {
  const { unitId } = useParams()
  const { manifest } = useContent()
  const [query, setQuery] = useState('')
  const [loadedDocument, setLoadedDocument] = useState<LoadedDocument | null>(null)
  const [searchIndex, setSearchIndex] = useState<Record<string, string>>({})
  const [searchError, setSearchError] = useState<string | null>(null)

  const entries = useMemo(() => {
    if (!manifest) return []
    const rootEntry = getDocumentEntry(manifest, 'proyecto')
    return [rootEntry, ...manifest.units].filter((entry): entry is UnitEntry => entry !== null)
  }, [manifest])
  const activeEntry = useMemo(
    () => manifest && unitId ? getDocumentEntry(manifest, unitId) : null,
    [manifest, unitId],
  )

  useEffect(() => {
    if (!manifest) return
    const controller = new AbortController()
    const documents = [getDocumentEntry(manifest, 'proyecto'), ...manifest.units]
      .filter((entry): entry is UnitEntry => entry !== null)

    Promise.all(documents.map(async (entry) => [
      entry.id,
      await fetchDocument(entry.readmeUrl, controller.signal),
    ] as const))
      .then((indexedDocuments) => {
        setSearchIndex(Object.fromEntries(indexedDocuments))
        setSearchError(null)
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return
        setSearchError(cause instanceof Error ? cause.message : 'No se pudo indexar la documentación.')
      })

    return () => controller.abort()
  }, [manifest])

  const visibleEntries = entries.filter((entry) =>
    `${entry.title} ${entry.description} ${searchIndex[entry.id] ?? ''} UT${entry.number}`
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase()),
  )

  useEffect(() => {
    if (!activeEntry) return
    const controller = new AbortController()
    fetchDocument(activeEntry.readmeUrl, controller.signal)
      .then((markdown) => setLoadedDocument({ id: activeEntry.id, markdown, error: null }))
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return
        setLoadedDocument({
          id: activeEntry.id,
          markdown: '',
          error: cause instanceof Error ? cause.message : 'No se pudo cargar el documento.',
        })
      })
    return () => controller.abort()
  }, [activeEntry])

  const currentDocument = activeEntry && loadedDocument?.id === activeEntry.id ? loadedDocument : null
  const loading = Boolean(activeEntry && !currentDocument)
  const error = currentDocument?.error ?? null
  const markdown = currentDocument?.markdown ?? ''

  if (!manifest) return null

  return (
    <div className="page-content docs-page">
      <header className="page-intro">
        <div>
          <h1>Documentación.</h1>
        </div>
        <a href={manifest.repositoryUrl} target="_blank" rel="noreferrer">
          Ver originales en GitHub <ExternalLink size={16} aria-hidden="true" />
        </a>
      </header>

      <div className="docs-workspace">
        <aside className="docs-index">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Buscar documentos</span>
            <input
              type="search"
              placeholder="Buscar documento…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {searchError && <p className="search-error" role="status">{searchError}</p>}
          <nav aria-label="Índice de unidades">
            <span className="index-label">Proyecto</span>
            {visibleEntries.filter((entry) => entry.number === 0).map((entry) => (
              <Link className={unitId === entry.id ? 'is-active' : ''} key={entry.id} to={`/docs/${entry.id}`}>
                <span>README</span><span>{entry.title}</span>
              </Link>
            ))}
            <span className="index-label">Unidades</span>
            {visibleEntries.filter((entry) => entry.number > 0).map((entry) => (
              <Link className={unitId === entry.id ? 'is-active' : ''} key={entry.id} to={`/docs/${entry.id}`}>
                <span>UT{entry.number}</span><span>{entry.title}</span>
              </Link>
            ))}
            {visibleEntries.length === 0 && <p className="empty-state">No hay documentos para esa búsqueda.</p>}
          </nav>
        </aside>

        <div className="docs-main">
          <nav className="breadcrumbs" aria-label="Migas de pan">
            <Link to="/">Inicio</Link><span>/</span><Link to="/docs">Documentación</Link>
            {activeEntry && <><span>/</span><span aria-current="page">{activeEntry.title}</span></>}
          </nav>

          {!activeEntry && <DocumentCatalog entries={visibleEntries} />}
          {activeEntry && loading && <p className="docs-message">Cargando documento original…</p>}
          {activeEntry && error && <p className="docs-error" role="alert">{error}</p>}
          {activeEntry && !loading && !error && markdown && (
            <>
              <header className="document-heading">
                <div>
                  <h1>{activeEntry.title}</h1>
                  <p>{activeEntry.description}</p>
                </div>
                <div className="document-origin-links">
                  <a href={activeEntry.sourceUrl} target="_blank" rel="noreferrer">
                    Archivo original <ExternalLink size={15} aria-hidden="true" />
                  </a>
                  <a href={activeEntry.folderUrl} target="_blank" rel="noreferrer">
                    Carpeta original <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </div>
              </header>
              <MarkdownDocument content={markdown} documentPath={activeEntry.readmeUrl.replace(/^content\//, '')} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
