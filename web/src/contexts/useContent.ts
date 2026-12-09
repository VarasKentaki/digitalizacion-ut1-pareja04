import { useContext } from 'react'
import { ContentContext } from './contentContextValue'

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent debe usarse dentro de ContentProvider.')
  return context
}
