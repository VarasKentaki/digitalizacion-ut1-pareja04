import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import { ExternalLink, Maximize2, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import rehypeSanitize from 'rehype-sanitize'
import remarkGfm from 'remark-gfm'
import GithubSlugger from 'github-slugger'
import { useNavigate } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { useTheme } from '../../contexts/useTheme'
import { publicUrl } from '../../services/contentRepository'
import type { UnitEntry } from '../../types/content'
import MermaidDiagram from './MermaidDiagram'

interface MarkdownDocumentProps {
  content: string
  documentPath: string
}

interface Heading {
  depth: number
  text: string
  id: string
}

function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger()
  return markdown
    .split('\n')
    .flatMap((line) => {
      const match = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line)
      if (!match) return []
      const hashes = match[1]
      const heading = match[2]
      if (!hashes || !heading) return []
      const text = heading.replace(/`([^`]+)`/g, '$1').replace(/[*_~]/g, '')
      return [{ depth: hashes.length, text, id: slugger.slug(text) }]
    })
}

function mapDocumentId(path: string, units: UnitEntry[]): string | null {
  const normalizedPath = decodeURIComponent(path).replace(/^\/+/, '')
  const unit = units.find((entry) => entry.readmeUrl.replace(/^content\//, '') === normalizedPath)
  if (unit) return unit.id
  return normalizedPath === 'README.md' ? 'proyecto' : null
}

export default function MarkdownDocument({ content, documentPath }: MarkdownDocumentProps) {
  const navigate = useNavigate()
  const { manifest } = useContent()
  const { theme } = useTheme()
  const [mermaidFailureTheme, setMermaidFailureTheme] = useState<string | null>(null)
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null)
  const mermaidAllowed = mermaidFailureTheme !== theme

  useEffect(() => {
    if (!lightboxImage) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxImage(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxImage])
  const headings = useMemo(() => extractHeadings(content), [content])
  const documentUrl = useMemo(
    () => new URL(publicUrl(`content/${documentPath}`), window.location.origin),
    [documentPath],
  )

  const resolveSource = useCallback((source?: string): string | undefined => {
    if (!source || /^(?:[a-z]+:)?\/\//i.test(source) || source.startsWith('data:')) return source
    try {
      return new URL(source, documentUrl).href
    } catch {
      return source
    }
  }, [documentUrl])

  const resolveLinkHref = useCallback((href?: string): string | undefined => {
    if (!href || href.startsWith('#') || /^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return href
    }
    try {
      const resolved = new URL(href, documentUrl)
      const contentPrefix = new URL(publicUrl('content/'), window.location.origin).pathname
      if (!resolved.pathname.startsWith(contentPrefix)) return href
      const relativePath = resolved.pathname.slice(contentPrefix.length)
      if (/\.md$/i.test(resolved.pathname)) return resolved.href
      if (href.endsWith('/') && manifest) {
        const cleanDir = relativePath.replace(/\/+$/, '')
        return `${manifest.repositoryUrl}/tree/${manifest.sourceRef}/${cleanDir}`
      }
      return resolved.href
    } catch {
      return href
    }
  }, [documentUrl, manifest])

  const handleLink = useCallback((event: MouseEvent<HTMLAnchorElement>, href?: string) => {
    if (!href) return
    if (href.startsWith('#')) {
      event.preventDefault()
      const target = document.getElementById(decodeURIComponent(href.slice(1)))
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (!manifest || /^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')) return

    try {
      const resolved = new URL(href, documentUrl)
      const contentPrefix = new URL(publicUrl('content/'), window.location.origin).pathname
      if (!resolved.pathname.startsWith(contentPrefix) || !/\.md$/i.test(resolved.pathname)) return
      const relativePath = resolved.pathname.slice(contentPrefix.length)
      const targetId = mapDocumentId(relativePath, manifest.units)
      if (!targetId) return
      event.preventDefault()
      navigate(`/docs/${targetId}${resolved.hash}`)
    } catch {
      return
    }
  }, [documentUrl, manifest, navigate])

  const handleMermaidError = useCallback(() => setMermaidFailureTheme(theme), [theme])
  const components: Components = {
    a: ({ href, children, ...props }) => {
      const resolvedHref = resolveLinkHref(href)
      const isExternalDir = Boolean(href && href.endsWith('/') && resolvedHref?.startsWith('http'))
      return (
        <a
          href={resolvedHref}
          {...(isExternalDir ? { target: '_blank', rel: 'noreferrer' } : {})}
          {...props}
          onClick={(event) => handleLink(event, href)}
        >
          {children}
        </a>
      )
    },
    img: ({ src, alt, ...props }) => {
      const resolvedSrc = resolveSource(src)
      const label = alt ?? ''
      return (
        <span className="doc-figure">
          <img
            src={resolvedSrc}
            alt={label}
            loading="lazy"
            style={{ cursor: resolvedSrc ? 'zoom-in' : undefined }}
            onClick={() => resolvedSrc && setLightboxImage({ src: resolvedSrc, alt: label })}
            {...props}
          />
          {resolvedSrc ? (
            <span className="doc-figure__actions">
              <button
                type="button"
                className="doc-figure__btn"
                onClick={() => setLightboxImage({ src: resolvedSrc, alt: label })}
              >
                <Maximize2 size={14} aria-hidden="true" />
                Ampliar
              </button>
              <a className="doc-figure__btn" href={resolvedSrc} target="_blank" rel="noreferrer">
                <ExternalLink size={14} aria-hidden="true" />
                Abrir imagen
              </a>
            </span>
          ) : null}
        </span>
      )
    },
    code: ({ className, children, ...props }) => {
      if (className?.includes('language-mermaid')) {
        return mermaidAllowed
          ? <MermaidDiagram chart={String(children).replace(/\n$/, '')} onError={handleMermaidError} />
          : <pre className="mermaid-fallback"><code>{children}</code></pre>
      }
      return <code className={className} {...props}>{children}</code>
    },
    pre: ({ children }) => <pre className="markdown-code">{children}</pre>,
  }

  return (
    <div className="document-layout">
      <article className="markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeSlug, rehypeHighlight]}
          components={components}
        >
          {content}
        </ReactMarkdown>
      </article>
      <aside className="document-toc" aria-label="Contenido del documento">
        <h2>En esta página</h2>
        <nav>
          {headings.map((heading) => (
            <a
              className={`document-toc__item document-toc__item--depth-${heading.depth}`}
              href={`#${heading.id}`}
              key={`${heading.id}-${heading.depth}`}
              onClick={(event) => handleLink(event, `#${heading.id}`)}
            >
              {heading.text}
            </a>
          ))}
        </nav>
        <a className="document-toc__source" href={documentUrl.href} target="_blank" rel="noreferrer">
          Documento sincronizado
        </a>
      </aside>
      {lightboxImage ? (
        <div
          className="doc-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt || 'Vista ampliada del diagrama'}
          onClick={() => setLightboxImage(null)}
        >
          <div className="doc-lightbox__inner" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="doc-lightbox__close"
              onClick={() => setLightboxImage(null)}
            >
              <X size={16} aria-hidden="true" /> Cerrar
            </button>
            <img src={lightboxImage.src} alt={lightboxImage.alt} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
