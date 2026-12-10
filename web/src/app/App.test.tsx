import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { ContentManifest } from '../types/content'

const unit = {
  id: 'ut1-it-ot',
  number: 1,
  title: 'Unidad 1: análisis IT/OT',
  description: 'Análisis del proceso de maduración.',
  order: 1,
  readme: 'ut1-it-ot/README.md',
  readmeUrl: 'content/ut1-it-ot/README.md',
  sourceUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/blob/master/ut1-it-ot/README.md',
  folderUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/tree/master/ut1-it-ot',
}

const futureUnit = {
  id: 'ut10-analisis-final',
  number: 10,
  title: 'Unidad futura de análisis',
  description: 'Documentación añadida en una carpeta UT posterior.',
  order: 10,
  readme: 'ut10-analisis-final/README.md',
  readmeUrl: 'content/ut10-analisis-final/README.md',
  sourceUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/blob/master/ut10-analisis-final/README.md',
  folderUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/tree/master/ut10-analisis-final',
}

const manifest: ContentManifest = {
  schemaVersion: 1,
  repositoryUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04',
  sourceRef: 'master',
  makeCodeEditorUrl: 'https://makecode.microbit.org/',
  projectReadme: {
    path: 'content/README.md',
    sourceUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/blob/master/README.md',
  },
  units: [unit, futureUnit],
  resources: [{
    id: 'main.ts',
    name: 'main.ts',
    path: 'content/main.ts',
    category: 'MakeCode',
    extension: 'ts',
    size: 1024,
    sourceUrl: 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04/blob/master/main.ts',
  }],
}

function installFetchMock() {
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.endsWith('content-manifest.json')) {
      return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/json' } })
    }
    if (url.endsWith('/ut1-it-ot/README.md')) {
      return new Response('# Unidad 1: análisis IT/OT\n\nDocumento cargado desde el manifiesto.')
    }
    return new Response('Código MakeCode original')
  }))
}

describe('application navigation', () => {
  beforeEach(() => {
    sessionStorage.clear()
    window.location.hash = ''
    installFetchMock()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('navigates to a discovered unit document and loads its original Markdown', async () => {
    const user = userEvent.setup()
    render(<App />)

    const docsLink = await screen.findByRole('link', { name: 'Documentación' })
    expect(docsLink).toHaveAttribute('href', '#/docs')
    await user.click(docsLink)
    expect(await screen.findByRole('heading', { name: 'Documentación del proyecto.' })).toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Buscar documentos' }), 'manifiesto')
    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Unidad 1: análisis IT\/OT/ }).length).toBeGreaterThan(0)
    })
    const unitLink = screen.getAllByRole('link', { name: /Unidad 1: análisis IT\/OT/ })
      .find((link) => link.getAttribute('href') === '#/docs/ut1-it-ot')
    if (!unitLink) throw new Error('No se encontró el enlace a la unidad detectada.')
    await user.click(unitLink)
    expect(await screen.findByText('Documento cargado desde el manifiesto.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Carpeta original/ })).toHaveAttribute('href', unit.folderUrl)
  })

  it('keeps the selected theme for the current browser session', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: 'Cambiar al tema oscuro Dracula' }))

    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dracula'))
    expect(sessionStorage.getItem('queseria-theme')).toBe('dracula')
  })

  it('serves a downloadable resource from the Pages base path', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(await screen.findByRole('link', { name: 'Descargas' }))

    const downloadLink = await screen.findByRole('link', { name: /Descargar/ })
    expect(downloadLink.getAttribute('href')).toMatch(/\/content\/main\.ts$/)
    expect(downloadLink).toHaveAttribute('download', 'main.ts')
  })

  it('navigates from the header to the 3D viewer route', async () => {
    const user = userEvent.setup()
    render(<App />)

    const viewerLink = await screen.findByRole('link', { name: 'Laboratorio 3D' })
    expect(viewerLink).toHaveAttribute('href', '#/lab')
    await user.click(viewerLink)

    expect(await screen.findByRole('heading', { name: 'Modelos originales.' })).toBeInTheDocument()
  })

  it('keeps the original README facts and references represented on the homepage', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Digitalización de una quesería artesanal' })).toBeInTheDocument()
    expect(screen.getByText('Quesería Artesanal Montes de Zamora S.L.')).toBeInTheDocument()
    expect(screen.getByText('Fuentesaúco y Toro, Zamora, Castilla y León')).toBeInTheDocument()
    expect(screen.getByText('Lectura superior a 50')).toBeInTheDocument()
    expect(screen.getByText('Más de 1500 mg o menos de −1500 mg')).toBeInTheDocument()
    expect(screen.getByText('Icono, sonido e indicador P0')).toBeInTheDocument()
    expect(screen.getByText(/2000 ms/)).toBeInTheDocument()
    expect(screen.getByText(/115200 baudios/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Presentación del proyecto' })).toHaveAttribute(
      'href',
      'https://canva.link/8lub0fvlmt75bd2',
    )
  })

  it('links every discovered unit from the homepage to its document and source folder', async () => {
    render(<App />)

    expect(await screen.findByRole('link', {
      name: 'Abrir documentación de UT10: Unidad futura de análisis',
    })).toHaveAttribute('href', '#/docs/ut10-analisis-final')
    expect(screen.getByRole('link', {
      name: 'Abrir carpeta original de UT10: Unidad futura de análisis',
    })).toHaveAttribute('href', futureUnit.folderUrl)
  })
})
