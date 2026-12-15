import { ArrowDownRight, ArrowUpRight, BookOpen, ExternalLink, FileCode2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useContent } from '../../contexts/useContent'
import { publicUrl } from '../../services/contentRepository'
import type { DownloadResource } from '../../types/content'

const makeCodeEditorUrl = 'https://makecode.microbit.org/'
const repositoryUrl = 'https://github.com/VarasKentaki/digitalizacion-ut1-pareja04'
const presentationUrl = 'https://canva.link/8lub0fvlmt75bd2'

function ResourceLink({ resource }: { resource: DownloadResource }) {
  return (
    <li>
      <a href={publicUrl(resource.path)} download={resource.name}>
        <span>{resource.name}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </li>
  )
}

export default function HomePage() {
  const { manifest } = useContent()
  const editorUrl = manifest?.makeCodeEditorUrl ?? makeCodeEditorUrl
  const makeCodeFiles = manifest?.resources.filter((resource) =>
    ['main.ts', 'main.blocks', 'pxt.json', 'test.ts'].includes(resource.name),
  ) ?? []

  return (
    <div className="page-content home-page">
      <section className="hero-section" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Digitalización de una quesería artesanal</h1>
          <p className="lead">
            La cámara, bajo observación: supervisión IoT para cuidar la maduración del queso.
          </p>
          <div className="hero-actions">
            <Link className="action-link" to="/docs/proyecto">
              Leer el proyecto <ArrowDownRight size={18} aria-hidden="true" />
            </Link>
            <Link className="quiet-link" to="/monitor">Monitor UT3</Link>
            <Link className="quiet-link" to="/lab">Ver carcasas 3D</Link>
          </div>
          <p className="hero-meta">Proyecto integrador de Industria 4.0 e IoT, Pareja 04.</p>
          <p className="hero-meta">Quesería Artesanal Montes de Zamora S.L., Fuentesaúco y Toro.</p>
        </div>
        <figure className="hero-figure">
          <img
            src={publicUrl('content/assets/diagrams/01-evolucion-proyecto.svg')}
            width="1440"
            height="500"
            alt="Evolución del proyecto: análisis IT/OT, prototipo micro:bit y futura supervisión web"
            fetchPriority="high"
          />
          <figcaption>De UT1 al prototipo de edge computing, con UT3 como evolución prevista.</figcaption>
        </figure>
      </section>

      <section className="content-section" aria-labelledby="context-heading">
        <div className="section-heading">
          <h2 id="context-heading">Una cámara. Tres señales.</h2>
          <p>
            La supervisión manual puede retrasar la detección de condiciones que ponen en riesgo
            los lotes durante el madurado y curado.
          </p>
        </div>
        <div className="context-layout">
          <div className="context-copy">
            <p>
              El proyecto digitaliza la observación de una cámara de maduración. La micro:bit
              procesa las lecturas cerca del proceso físico; la parte IT recibe los datos para su
              consulta y evolución posterior.
            </p>
            <p>
              El objetivo es advertir con rapidez de temperaturas elevadas, entrada de luz o
              movimientos anómalos, reduciendo el riesgo de deterioro de los lotes.
            </p>
          </div>
          <div className="table-scroll">
            <table className="facts-table">
              <tbody>
                <tr><th scope="row">Empresa</th><td>Quesería Artesanal Montes de Zamora S.L.</td></tr>
                <tr><th scope="row">Ubicación</th><td>Fuentesaúco y Toro, Zamora, Castilla y León</td></tr>
                <tr><th scope="row">Entorno OT</th><td>Cámara de maduración y curado de queso</td></tr>
                <tr><th scope="row">Tecnologías</th><td>Industria 4.0, IoT y Edge Computing</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="content-section" aria-labelledby="signals-heading">
        <div className="section-heading">
          <h2 id="signals-heading">Lecturas y umbrales.</h2>
          <p>
            La placa evalúa las condiciones localmente. Cualquier incidencia activa la señal P0 y
            el aviso general; las lecturas salen por serie como una línea JSON.
          </p>
        </div>
        <div className="table-scroll">
          <table className="sensor-table">
            <thead>
              <tr>
                <th scope="col">Señal</th>
                <th scope="col">Condición inicial</th>
                <th scope="col">Respuesta descrita</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Temperatura</td>
                <td>Límite: 12 °C; alerta al superarlo</td>
                <td>Icono, sonido e indicador P0</td>
              </tr>
              <tr>
                <td>Luz</td>
                <td>Lectura superior a 50</td>
                <td>Posible apertura o entrada de luz</td>
              </tr>
              <tr>
                <td>Aceleración Z</td>
                <td>Más de 1500 mg o menos de −1500 mg</td>
                <td>Movimiento o golpe anómalo</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="note-line">
          El umbral de luz es provisional y debe calibrarse con mediciones reales de la cámara.
          El ciclo de supervisión se repite cada 2000 ms.
        </p>
      </section>

      <section className="content-section diagram-section" aria-labelledby="flow-heading">
        <div className="section-heading">
          <h2 id="flow-heading">Del sensor a la alerta.</h2>
          <p>
            La BBC micro:bit v2 mide temperatura, luz y aceleración, decide localmente y comunica
            el resultado por USB serie.
          </p>
        </div>
        <figure className="content-figure">
          <div className="diagram-frame">
            <img
              src={publicUrl('content/assets/diagrams/02-funcionamiento-general-ut2.svg')}
              width="1600"
              height="760"
              loading="lazy"
              alt="Diagrama del funcionamiento general de UT2 con la micro:bit, los sensores y la comunicación serie"
            />
          </div>
          <figcaption>
            En cada ciclo se envían `temp`, `lux`, `acc` y `alert` en formato JSON. P0 se activa
            cuando alguna condición supera el umbral inicial.
          </figcaption>
        </figure>
      </section>

      <section className="content-section" aria-labelledby="roadmap-heading">
        <div className="section-heading">
          <h2 id="roadmap-heading">Una evolución documentada.</h2>
          <p>El trabajo se organiza por unidades, desde el análisis de planta hasta la mejora web futura.</p>
        </div>
        <div className="table-scroll">
          <table className="phase-table timeline-table">
            <thead>
              <tr><th scope="col">Fase</th><th scope="col">Enfoque</th><th scope="col">Estado</th></tr>
            </thead>
            <tbody>
              <tr><td>UT1</td><td>Análisis de la empresa, entorno OT y problema de conservación.</td><td>Documentada</td></tr>
              <tr><td>UT2</td><td>Supervisión con micro:bit v2, alertas locales y comunicación serie.</td><td>Prototipo funcional</td></tr>
              <tr><td>UT3</td><td>Recepción por Web Serial, validación, gráfica Chart.js y envío a Supabase.</td><td>Implementada</td></tr>
            </tbody>
          </table>
        </div>
        <nav className="unit-catalog-grid" aria-label="Unidades documentadas">
          {manifest?.units.map((unit) => (
            <article className="unit-catalog-entry" key={unit.id}>
              <Link
                className="unit-catalog-entry__document"
                to={`/docs/${unit.id}`}
                aria-label={`Abrir documentación de UT${unit.number}: ${unit.title}`}
              >
                <span className="unit-catalog-entry__number">UT{unit.number}</span>
                <span className="unit-catalog-entry__copy">
                  <strong>{unit.title}</strong>
                  <span>{unit.description}</span>
                </span>
                <BookOpen size={18} aria-hidden="true" />
              </Link>
              <a
                className="unit-catalog-entry__source btn btn-ghost"
                href={unit.folderUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir carpeta original de UT${unit.number}: ${unit.title}`}
              >
                Carpeta original <ExternalLink size={14} aria-hidden="true" />
              </a>
            </article>
          ))}
        </nav>
      </section>

      <section className="content-section setup-layout setup-band" aria-labelledby="setup-heading">
        <div>
          <h2 id="setup-heading">Probar el prototipo.</h2>
          <p className="note-line">
            Importa el repositorio en MakeCode y descarga el programa a una BBC micro:bit v2.
          </p>
          <p className="hero-actions">
            <a className="action-link" href={editorUrl} target="_blank" rel="noreferrer">
              Abrir MakeCode <ExternalLink size={16} aria-hidden="true" />
            </a>
          </p>
        </div>
        <ol className="setup-steps">
          <li><span>Abre Microsoft MakeCode para micro:bit.</span></li>
          <li><span>Selecciona Importar y después Importar URL.</span></li>
          <li><span>Introduce <a href={repositoryUrl} target="_blank" rel="noreferrer">{repositoryUrl}</a> como URL del proyecto.</span></li>
          <li><span>Descarga el programa en una BBC micro:bit v2.</span></li>
          <li><span>Lee la salida serie a 115200 baudios.</span></li>
        </ol>
      </section>

      <section className="content-section" aria-labelledby="files-heading">
        <div className="section-heading">
          <h2 id="files-heading">Fuentes originales.</h2>
          <p>El código MakeCode y la documentación académica siguen disponibles en el repositorio.</p>
        </div>
        <ul className="resource-links">
          {makeCodeFiles.map((resource) => <ResourceLink key={resource.id} resource={resource} />)}
          <li>
            <Link to="/downloads">
              <span>Todos los recursos</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
          <li>
            <a href={repositoryUrl} target="_blank" rel="noreferrer">
              <span>Repositorio en GitHub</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={presentationUrl} target="_blank" rel="noreferrer">
              <span>Presentación del proyecto</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </li>
        </ul>
        <div className="authors-line">
          <span>Álvaro Varas y Camila Yomaira</span>
          <span>Industria 4.0, IoT, Edge Computing y digitalización</span>
          <a href={manifest?.projectReadme.sourceUrl ?? `${repositoryUrl}/blob/master/README.md`} target="_blank" rel="noreferrer">
            <FileCode2 size={16} aria-hidden="true" /> README original
          </a>
        </div>
      </section>
    </div>
  )
}
