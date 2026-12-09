export interface UnitEntry {
  id: string
  number: number
  title: string
  description: string
  status?: string
  order: number
  readme: string
  readmeUrl: string
  sourceUrl: string
  folderUrl: string
}

export interface DownloadResource {
  id: string
  name: string
  path: string
  category: string
  extension: string
  size: number
  sourceUrl: string
  model?: ModelGeometry
}

export interface ModelGeometry {
  triangles: number
  bounds: {
    min: [number, number, number]
    max: [number, number, number]
  }
  dimensions: [number, number, number]
}

export interface ContentManifest {
  schemaVersion: number
  repositoryUrl: string
  sourceRef: string
  makeCodeEditorUrl: string
  projectReadme: {
    path: string
    sourceUrl: string
  }
  units: UnitEntry[]
  resources: DownloadResource[]
}

export type AppTheme = 'queseria' | 'dracula'
