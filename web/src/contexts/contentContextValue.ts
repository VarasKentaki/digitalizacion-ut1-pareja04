import { createContext } from 'react'
import type { ContentManifest } from '../types/content'

export interface ContentState {
  manifest: ContentManifest | null
  loading: boolean
  error: string | null
}

export const ContentContext = createContext<ContentState | null>(null)
