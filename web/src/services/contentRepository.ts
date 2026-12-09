import type { ContentManifest, UnitEntry } from '../types/content'

const baseUrl = import.meta.env.BASE_URL

export function publicUrl(path: string): string {
  return `${baseUrl}${path.replace(/^\/+/, '')}`
}

export async function fetchContentManifest(signal?: AbortSignal): Promise<ContentManifest> {
  const response = await fetch(publicUrl('content-manifest.json'), signal ? { signal } : {})
  if (!response.ok) {
    throw new Error(`No se pudo cargar el índice de contenido (${response.status}).`)
  }

  const manifest: unknown = await response.json()
  if (!isContentManifest(manifest)) {
    throw new Error('El índice de contenido no tiene un formato válido.')
  }
  return manifest
}

export async function fetchDocument(path: string, signal?: AbortSignal): Promise<string> {
  const response = await fetch(publicUrl(path), signal ? { signal } : {})
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${path} (${response.status}).`)
  }
  return response.text()
}

export function getDocumentEntry(manifest: ContentManifest, id: string): UnitEntry | null {
  if (id === 'proyecto') {
    return {
      id: 'proyecto',
      number: 0,
      title: 'Digitalización de una quesería artesanal',
      description: 'README principal del proyecto.',
      order: 0,
      readme: 'README.md',
      readmeUrl: manifest.projectReadme.path,
      sourceUrl: manifest.projectReadme.sourceUrl,
      folderUrl: manifest.repositoryUrl,
    }
  }
  return manifest.units.find((unit) => unit.id === id) ?? null
}

function isContentManifest(value: unknown): value is ContentManifest {
  if (typeof value !== 'object' || value === null) return false
  const manifest = value as Partial<ContentManifest>
  return (
    manifest.schemaVersion === 1 &&
    typeof manifest.repositoryUrl === 'string' &&
    typeof manifest.sourceRef === 'string' &&
    typeof manifest.makeCodeEditorUrl === 'string' &&
    Array.isArray(manifest.units) &&
    Array.isArray(manifest.resources) &&
    typeof manifest.projectReadme === 'object' &&
    manifest.projectReadme !== null &&
    typeof manifest.projectReadme.path === 'string' &&
    typeof manifest.projectReadme.sourceUrl === 'string'
  )
}
