import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Vector3 } from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const repositoryRoot = path.resolve(scriptDirectory, '../..')
const publicRoot = path.resolve(repositoryRoot, 'web/public')
const contentRoot = path.resolve(publicRoot, 'content')
const manifestPath = path.resolve(publicRoot, 'content-manifest.json')
const repositoryUrl = 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04'
const sourceRef = process.env.CONTENT_REF || process.env.GITHUB_REF_NAME || 'master'
const makeCodeEditorUrl = 'https://makecode.microbit.org/'
const allowedExtensions = new Set([
  '.blocks',
  '.c',
  '.cpp',
  '.css',
  '.csv',
  '.gcode',
  '.hex',
  '.html',
  '.ino',
  '.jpeg',
  '.jpg',
  '.js',
  '.json',
  '.md',
  '.pdf',
  '.png',
  '.py',
  '.sql',
  '.stl',
  '.svg',
  '.ts',
  '.txt',
  '.uf2',
  '.webp',
])
const excludedDirectories = new Set([
  'built',
  'coverage',
  'dist',
  'node_modules',
  'pxt_modules',
  'yotta_modules',
  'yotta_targets',
])
const rootFiles = [
  'README.md',
  'main.ts',
  'main.blocks',
  'pxt.json',
  'test.ts',
  'Makefile',
]

function isWithin(parent, candidate) {
  const relative = path.relative(parent, candidate)
  return relative !== '' && !relative.startsWith(`..${path.sep}`) && relative !== '..'
}

function githubFileUrl(relativePath, kind = 'blob') {
  const encodedPath = relativePath.split('/').map(encodeURIComponent).join('/')
  return `${repositoryUrl}/${kind}/${encodeURIComponent(sourceRef)}/${encodedPath}`
}

function categoryFor(relativePath) {
  const extension = path.extname(relativePath).toLowerCase()

  if (relativePath.startsWith('assets/diagrams/')) return 'Diagramas'
  if (extension === '.stl') return 'Modelos 3D'
  if (extension === '.gcode') return 'Impresión 3D'
  if (['main.ts', 'main.blocks', 'pxt.json', 'test.ts'].includes(relativePath)) {
    return 'MakeCode'
  }
  if (extension === '.md') return 'Documentación'
  return 'Recursos'
}

async function copyFile(relativePath) {
  const sourcePath = path.resolve(repositoryRoot, relativePath)
  const destinationPath = path.resolve(contentRoot, relativePath)

  if (!isWithin(repositoryRoot, sourcePath) || !isWithin(contentRoot, destinationPath)) {
    throw new Error(`Ruta fuera de los directorios permitidos: ${relativePath}`)
  }

  const info = await stat(sourcePath)
  if (!info.isFile()) throw new Error(`No es un archivo: ${relativePath}`)

  await mkdir(path.dirname(destinationPath), { recursive: true })
  await cp(sourcePath, destinationPath)

  const model = path.extname(relativePath).toLowerCase() === '.stl'
    ? await inspectStl(sourcePath, relativePath)
    : undefined

  const portablePath = relativePath.split(path.sep).join('/')

  return {
    id: portablePath,
    name: path.basename(portablePath),
    path: `content/${portablePath}`,
    category: categoryFor(portablePath),
    extension: path.extname(portablePath).slice(1).toLowerCase(),
    size: info.size,
    sourceUrl: githubFileUrl(portablePath),
    ...(model ? { model } : {}),
  }
}

async function inspectStl(sourcePath, relativePath) {
  const file = await readFile(sourcePath)
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
  const geometry = new STLLoader().parse(buffer)
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox
  const positions = geometry.getAttribute('position')
  const normals = geometry.getAttribute('normal')

  if (
    !bounds ||
    !positions ||
    positions.count < 3 ||
    positions.count % 3 !== 0 ||
    !normals ||
    normals.count !== positions.count ||
    !positions.array.every(Number.isFinite) ||
    !normals.array.every(Number.isFinite)
  ) {
    geometry.dispose()
    throw new Error(`El STL no contiene una geometría triangular válida: ${relativePath}`)
  }

  const dimensions = bounds.getSize(new Vector3())
  const dimensionValues = [dimensions.x, dimensions.y, dimensions.z]
  if (!dimensionValues.every((value) => Number.isFinite(value) && value > 0)) {
    geometry.dispose()
    throw new Error(`El STL tiene dimensiones vacías o no finitas: ${relativePath}`)
  }

  const model = {
    triangles: positions.count / 3,
    bounds: {
      min: [bounds.min.x, bounds.min.y, bounds.min.z],
      max: [bounds.max.x, bounds.max.y, bounds.max.z],
    },
    dimensions: dimensionValues,
  }
  geometry.dispose()
  return model
}

async function collectDirectory(relativeDirectory) {
  const absoluteDirectory = path.resolve(repositoryRoot, relativeDirectory)
  const collected = []

  async function visit(directory, relativePath) {
    const entries = await readdir(directory, { withFileTypes: true })
    entries.sort((left, right) => left.name.localeCompare(right.name))

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue

      const childPath = path.join(directory, entry.name)
      const childRelativePath = path.join(relativePath, entry.name)

      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        if (excludedDirectories.has(entry.name)) continue
        await visit(childPath, childRelativePath)
        continue
      }

      if (!entry.isFile() || entry.name === 'unit.json' || entry.name === 'config.js') continue
      if (!allowedExtensions.has(path.extname(entry.name).toLowerCase())) continue
      collected.push(await copyFile(childRelativePath))
    }
  }

  await visit(absoluteDirectory, relativeDirectory)
  return collected
}

function readTitle(markdown, fallback) {
  const heading = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim()
  return heading || fallback
}

function readDescription(markdown) {
  const withoutHeading = markdown.replace(/^#.+\n/, '')
  const paragraph = withoutHeading
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .find((part) =>
      part &&
      !part.startsWith('<') &&
      !part.startsWith('![') &&
      !part.startsWith('|') &&
      !part.startsWith('#'),
    )

  return paragraph?.replace(/[`*_>#]/g, '').replace(/\s+/g, ' ').slice(0, 240) || ''
}

async function readUnitMetadata(directory, unitNumber, readme) {
  const metadataPath = path.join(repositoryRoot, directory, 'unit.json')
  let metadata = {}

  try {
    metadata = JSON.parse(await readFile(metadataPath, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw new Error(`Metadata inválida en ${directory}/unit.json: ${error.message}`)
    }
  }

  const allowedFields = new Set(['title', 'description', 'status', 'order'])
  for (const key of Object.keys(metadata)) {
    if (!allowedFields.has(key)) {
      throw new Error(`Campo no admitido "${key}" en ${directory}/unit.json`)
    }
  }

  for (const field of ['title', 'description', 'status']) {
    if (metadata[field] !== undefined && typeof metadata[field] !== 'string') {
      throw new Error(`"${field}" debe ser texto en ${directory}/unit.json`)
    }
  }
  if (metadata.order !== undefined && !Number.isInteger(metadata.order)) {
    throw new Error(`"order" debe ser entero en ${directory}/unit.json`)
  }

  const markdown = await readFile(path.join(repositoryRoot, readme), 'utf8')
  const fallbackTitle = readTitle(markdown, `UT${unitNumber}`)

  return {
    id: directory,
    number: unitNumber,
    title: metadata.title || fallbackTitle,
    description: metadata.description || readDescription(markdown),
    ...(metadata.status ? { status: metadata.status } : {}),
    order: metadata.order ?? unitNumber,
    readme,
    readmeUrl: `content/${readme.split(path.sep).join('/')}`,
    sourceUrl: githubFileUrl(readme),
    folderUrl: githubFileUrl(directory, 'tree'),
  }
}

export function discoverableUnitDirectories(entries) {
  return entries
    .filter((entry) => entry.isDirectory() && /^ut(\d+)-[a-z0-9-]+$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
}

async function discoverUnits() {
  const entries = await readdir(repositoryRoot, { withFileTypes: true })
  const directories = discoverableUnitDirectories(entries)
  const units = []
  const resources = []

  for (const directory of directories) {
    const unitNumber = Number(directory.match(/^ut(\d+)/i)?.[1])
    const readme = `${directory}/README.md`
    const readmePath = path.resolve(repositoryRoot, readme)

    try {
      await stat(readmePath)
    } catch {
      throw new Error(`La unidad ${directory} no tiene README.md`)
    }

    units.push(await readUnitMetadata(directory, unitNumber, readme))
    resources.push(...(await collectDirectory(directory)))
  }

  return { units, resources }
}

async function discoverContent() {
  if (!isWithin(publicRoot, contentRoot) || !isWithin(publicRoot, manifestPath)) {
    throw new Error('Las salidas generadas deben permanecer dentro de web/public/')
  }

  await rm(contentRoot, { recursive: true, force: true })
  await rm(manifestPath, { force: true })
  await mkdir(contentRoot, { recursive: true })

  const resources = []
  for (const file of rootFiles) resources.push(await copyFile(file))
  resources.push(...(await collectDirectory('assets')))

  const { units, resources: unitResources } = await discoverUnits()
  resources.push(...unitResources)
  resources.sort((left, right) => left.id.localeCompare(right.id))

  const manifest = {
    schemaVersion: 1,
    repositoryUrl,
    sourceRef,
    makeCodeEditorUrl,
    projectReadme: {
      path: 'content/README.md',
      sourceUrl: githubFileUrl('README.md'),
    },
    units,
    resources,
  }

  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`Contenido sincronizado: ${units.length} unidades, ${resources.length} recursos.`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  discoverContent().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
