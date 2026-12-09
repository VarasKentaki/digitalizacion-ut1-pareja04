import { useEffect, useMemo, useRef, useState } from 'react'
import type { BufferGeometry, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { OrbitControls as OrbitControlsType } from 'three/examples/jsm/controls/OrbitControls.js'
import { Download, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useContent } from '../../contexts/useContent'
import { useTheme } from '../../contexts/useTheme'
import { publicUrl } from '../../services/contentRepository'
import type { DownloadResource } from '../../types/content'

interface ModelStatus {
  id: string
  state: 'ready' | 'error'
  message: string
}

function displayModelName(resource: DownloadResource): string {
  return resource.name.replace(/\.stl$/i, '').replace(/[-_]+/g, ' ')
}

function formatDimension(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : '—'
}

function getThemeColor(property: string): string {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('No se pudo preparar la paleta del visor 3D.')

  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(property).trim()
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return `rgb(${red}, ${green}, ${blue})`
}

export default function ModelViewer() {
  const { manifest } = useContent()
  const { theme } = useTheme()
  const frameRef = useRef<HTMLDivElement>(null)
  const resetRef = useRef<(() => void) | null>(null)
  const zoomRef = useRef<((direction: number) => void) | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [modelResult, setModelResult] = useState<ModelStatus | null>(null)

  const models = useMemo(
    () => manifest?.resources.filter((resource) => resource.extension === 'stl') ?? [],
    [manifest],
  )
  const selectedModel = models.find((model) => model.id === selectedId) ?? models[0]
  const status = selectedModel
    ? modelResult?.id === selectedModel.id
      ? modelResult
      : { state: 'loading' as const, message: 'Cargando geometría STL…' }
    : { state: 'idle' as const, message: 'Selecciona un modelo para cargarlo.' }

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !selectedModel) return

    let active = true
    let renderer: WebGLRenderer | null = null
    let scene: Scene | null = null
    let camera: PerspectiveCamera | null = null
    let controls: OrbitControlsType | null = null
    let geometry: BufferGeometry | null = null
    let material: Mesh['material'] | null = null
    let mesh: Mesh | null = null
    let resizeObserver: ResizeObserver | null = null
    const dispose = () => {
      resizeObserver?.disconnect()
      resizeObserver = null
      controls?.dispose()
      controls = null
      renderer?.setAnimationLoop(null)
      geometry?.dispose()
      geometry = null
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose())
      else material?.dispose()
      material = null
      if (mesh) scene?.remove(mesh)
      mesh = null
      renderer?.dispose()
      renderer?.forceContextLoss()
      renderer?.domElement.remove()
      renderer = null
    }

    const initialize = async () => {
      try {
        const [THREE, { STLLoader }, { OrbitControls }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/loaders/STLLoader.js'),
          import('three/examples/jsm/controls/OrbitControls.js'),
        ])
        if (!active || !frameRef.current) return

        const canvasColor = getThemeColor('--color-paper-2')
        const accentColor = getThemeColor('--color-accent')
        const inkColor = getThemeColor('--color-ink')

        scene = new THREE.Scene()
        scene.background = new THREE.Color(canvasColor)
        camera = new THREE.PerspectiveCamera(42, frame.clientWidth / frame.clientHeight, 0.1, 100000)
        camera.position.set(1.7, -2.4, 1.8)
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(frame.clientWidth, frame.clientHeight)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.domElement.setAttribute('aria-hidden', 'true')
        frame.prepend(renderer.domElement)

        scene.add(new THREE.HemisphereLight(accentColor, inkColor, 2.2))
        const keyLight = new THREE.DirectionalLight(accentColor, 2.4)
        keyLight.position.set(4, 7, 5)
        scene.add(keyLight)
        const fillLight = new THREE.DirectionalLight(inkColor, 1.1)
        fillLight.position.set(-5, -2, 3)
        scene.add(fillLight)

        controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.enablePan = true
        controls.minDistance = 0.01
        controls.maxDistance = 100000

        const response = await fetch(publicUrl(selectedModel.path))
        if (!response.ok) throw new Error(`No se pudo descargar ${selectedModel.name} (${response.status}).`)
        const buffer = await response.arrayBuffer()
        if (!active) return
        geometry = new STLLoader().parse(buffer)
        geometry.computeBoundingBox()
        geometry.computeBoundingSphere()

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
          throw new Error('El STL no contiene una geometría triangular válida.')
        }
        const size = bounds.getSize(new THREE.Vector3())
        if (![size.x, size.y, size.z].every((value) => Number.isFinite(value) && value > 0)) {
          throw new Error('La geometría STL tiene dimensiones vacías o no finitas.')
        }

        material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(accentColor),
          metalness: 0.14,
          roughness: 0.66,
        })
        mesh = new THREE.Mesh(geometry, material)
        geometry.center()
        scene.add(mesh)

        const radius = geometry.boundingSphere?.radius ?? size.length() / 2
        const distance = Math.max(radius * 2.8, 0.1)
        camera.position.set(distance * 1.1, -distance * 1.5, distance * 1.2)
        camera.near = Math.max(distance / 1000, 0.001)
        camera.far = Math.max(distance * 100, 100)
        camera.updateProjectionMatrix()
        controls.target.set(0, 0, 0)
        controls.update()
        controls.saveState()

        resetRef.current = () => controls?.reset()
        zoomRef.current = (direction) => {
          if (!camera || !controls) return
          const offset = camera.position.clone().sub(controls.target).multiplyScalar(direction > 0 ? 0.82 : 1.22)
          camera.position.copy(controls.target).add(offset)
          controls.update()
        }

        resizeObserver = new ResizeObserver(() => {
          if (!camera || !renderer || !frameRef.current) return
          const { clientWidth, clientHeight } = frameRef.current
          if (!clientWidth || !clientHeight) return
          camera.aspect = clientWidth / clientHeight
          camera.updateProjectionMatrix()
          renderer.setSize(clientWidth, clientHeight)
        })
        resizeObserver.observe(frame)

        renderer.setAnimationLoop(() => {
          controls?.update()
          if (scene && camera && renderer) renderer.render(scene, camera)
        })
        setModelResult({
          id: selectedModel.id,
          state: 'ready',
          message: 'Geometría cargada en la escala original del archivo.',
        })
      } catch (error) {
        dispose()
        if (!active) return
        setModelResult({
          id: selectedModel.id,
          state: 'error',
          message: error instanceof Error ? error.message : 'No se pudo inicializar el visor 3D.',
        })
      }
    }

    void initialize()

    return () => {
      active = false
      resetRef.current = null
      zoomRef.current = null
      dispose()
    }
  }, [selectedModel, theme])

  if (!manifest) return null

  if (!selectedModel) {
    return (
      <div className="page-content lab-page">
        <header className="page-intro"><div><h1>Modelos originales.</h1></div></header>
        <p className="empty-state">No se han encontrado modelos STL en los recursos sincronizados.</p>
      </div>
    )
  }

  return (
    <div className="page-content lab-page">
      <header className="page-intro">
        <div>
          <h1>Modelos originales.</h1>
          <p>Inspección individual de los STL. No se presenta un ensamblado no verificado.</p>
        </div>
        <span className="model-count">{models.length} archivos STL</span>
      </header>

      <>
          <div className="lab-controls">
            <label className="model-picker">
              <span>Modelo</span>
              <select value={selectedModel.id} onChange={(event) => setSelectedId(event.target.value)}>
                {models.map((model) => <option key={model.id} value={model.id}>{displayModelName(model)}</option>)}
              </select>
            </label>
            <div className="viewer-toolbar" aria-label="Controles del visor">
              <button className="viewer-button" type="button" onClick={() => zoomRef.current?.(1)} aria-label="Acercar">
                <ZoomIn size={18} aria-hidden="true" />
              </button>
              <button className="viewer-button" type="button" onClick={() => zoomRef.current?.(-1)} aria-label="Alejar">
                <ZoomOut size={18} aria-hidden="true" />
              </button>
              <button className="viewer-button" type="button" onClick={() => resetRef.current?.()} aria-label="Restablecer vista">
                <RotateCcw size={17} aria-hidden="true" />
              </button>
              <a className="viewer-button" href={publicUrl(selectedModel.path)} download={selectedModel.name} aria-label="Descargar STL">
                <Download size={17} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            className="viewer-frame"
            ref={frameRef}
            role="img"
            aria-label={`Visor 3D de ${selectedModel.name}. Usa el ratón para rotar, desplazar y acercar.`}
          >
            {status.state !== 'ready' && (
              <div className={`viewer-overlay viewer-overlay--${status.state}`} role={status.state === 'error' ? 'alert' : 'status'}>
                <p>{status.message}</p>
              </div>
            )}
          </div>

          <div className="model-details">
            <div>
              <h2>{displayModelName(selectedModel)}</h2>
              <p>
                Archivo {selectedModel.name}. Orientación y escala según el STL original.
              </p>
            </div>
            {selectedModel.model && (
              <dl className="model-dimensions">
                <div><dt>Ancho X</dt><dd>{formatDimension(selectedModel.model.dimensions[0])}</dd></div>
                <div><dt>Profundidad Y</dt><dd>{formatDimension(selectedModel.model.dimensions[1])}</dd></div>
                <div><dt>Altura Z</dt><dd>{formatDimension(selectedModel.model.dimensions[2])}</dd></div>
                <div><dt>Triángulos</dt><dd>{selectedModel.model.triangles.toLocaleString('es-ES')}</dd></div>
              </dl>
            )}
          </div>
          <p className="note-line">
            Arrastra para rotar; usa la rueda para acercar o alejar y el botón secundario para desplazar.
            Las dimensiones se expresan en las unidades nativas del STL; no se aplica conversión ni transformación de ensamblado.
          </p>
      </>
    </div>
  )
}
