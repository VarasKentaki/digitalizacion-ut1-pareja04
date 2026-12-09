import { useEffect, useId, useState } from 'react'
import { useTheme } from '../../contexts/useTheme'

interface MermaidDiagramProps {
  chart: string
  onError: () => void
}

export default function MermaidDiagram({ chart, onError }: MermaidDiagramProps) {
  const componentId = useId().replace(/:/g, '')
  const { theme } = useTheme()
  const [rendered, setRendered] = useState<{ key: string; svg: string } | null>(null)
  const renderKey = `${theme}:${chart}`

  useEffect(() => {
    let active = true

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: theme === 'dracula' ? 'dark' : 'neutral',
          fontFamily: 'var(--font-body)',
        })
        return mermaid.render(`diagram-${componentId}`, chart)
      })
      .then((result) => {
        if (active) setRendered({ key: renderKey, svg: result.svg })
      })
      .catch(() => {
        if (active) onError()
      })

    return () => {
      active = false
    }
  }, [chart, componentId, onError, renderKey, theme])

  if (rendered?.key !== renderKey) return <p className="diagram-loading">Renderizando diagrama…</p>
  return <div className="mermaid-diagram" dangerouslySetInnerHTML={{ __html: rendered.svg }} />
}
