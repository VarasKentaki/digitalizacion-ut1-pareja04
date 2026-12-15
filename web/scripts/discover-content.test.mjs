// @vitest-environment node
import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { discoverableUnitDirectories } from './discover-content.mjs'

const webDirectory = path.dirname(fileURLToPath(import.meta.url)).replace(`${path.sep}scripts`, '')
const repositoryRoot = path.resolve(webDirectory, '..')
const publicRoot = path.join(webDirectory, 'public')

describe('automatic content discovery', () => {
  it('finds future numbered unit directories without a registry', () => {
    const directories = [
      { name: 'ut1-it-ot', isDirectory: () => true },
      { name: 'ut2-thd-microbit', isDirectory: () => true },
      { name: 'ut10-analisis-final', isDirectory: () => true },
      { name: 'notes', isDirectory: () => true },
      { name: 'ut4-not-a-directory.md', isDirectory: () => false },
    ]

    expect(discoverableUnitDirectories(directories)).toEqual([
      'ut1-it-ot',
      'ut2-thd-microbit',
      'ut10-analisis-final',
    ])
  })

  it('synchronizes every original STL with valid bounds and triangle data', async () => {
    const manifest = JSON.parse(await readFile(path.join(publicRoot, 'content-manifest.json'), 'utf8'))
    const models = manifest.resources.filter((resource) => resource.extension === 'stl')

    expect(models.map((model) => model.name).sort()).toEqual([
      'carcasa-base.stl',
      'carcasa-tapa.stl',
      'carcasa-microbit.stl',
    ].sort())
    for (const model of models) {
      expect(model.model.triangles).toBeGreaterThan(0)
      expect(model.model.dimensions).toHaveLength(3)
      expect(model.model.dimensions.every((dimension) => Number.isFinite(dimension) && dimension > 0)).toBe(true)
      await access(path.resolve(publicRoot, model.path))
    }
  })

  it('copies original MakeCode, diagrams and print files into public content', async () => {
    const manifest = JSON.parse(await readFile(path.join(publicRoot, 'content-manifest.json'), 'utf8'))
    const resources = new Set(manifest.resources.map((resource) => resource.id))

    for (const original of [
      'main.ts',
      'main.blocks',
      'pxt.json',
      'test.ts',
      'assets/diagrams/01-evolucion-proyecto.svg',
      'assets/diagrams/01-evolucion-proyecto.png',
      'ut1-it-ot/carcasa-microbit.stl',
      'ut2-thd-microbit/carcasa-base_PLA_19m36s.gcode',
      'ut2-thd-microbit/carcasa-tapa_PLA_7m29s.gcode',
    ]) {
      expect(resources.has(original), original).toBe(true)
    }

    expect(manifest.units.map((unit) => unit.id)).toEqual(['ut1-it-ot', 'ut2-thd-microbit', 'ut3-cloud-dashboard'])
    expect(await readFile(path.join(repositoryRoot, 'README.md'), 'utf8')).toContain('Montes de Zamora')
  })
})
