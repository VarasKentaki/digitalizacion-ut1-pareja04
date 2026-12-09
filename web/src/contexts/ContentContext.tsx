import { useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { fetchContentManifest } from '../services/contentRepository'
import type { ContentState } from './contentContextValue'
import { ContentContext } from './contentContextValue'

export function ContentProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ContentState>({
    manifest: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    fetchContentManifest(controller.signal)
      .then((manifest) => setState({ manifest, loading: false, error: null }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({
          manifest: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Error desconocido al cargar contenido.',
        })
      })
    return () => controller.abort()
  }, [])

  const value = useMemo(() => state, [state])
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
