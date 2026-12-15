import { ExternalLink } from 'lucide-react'

const dashboardUrl = `${import.meta.env.BASE_URL}content/ut3-cloud-dashboard/index.html`

export default function MonitorPage() {
  return (
    <section className="page-content monitor-page">
      <div className="monitor-page__header">
        <div>
          <p className="eyebrow">UT3 · Sistemas cloud</p>
          <h1>Monitor ambiental en tiempo real</h1>
          <p>
            Conecta la BBC micro:bit v2 por USB (Chrome o Edge en escritorio) o usa el modo simulación.
            En GitHub Pages funciona sin credenciales privadas; para guardar en tu proyecto de Supabase,
            ejecuta el panel en local con tu <code>config.js</code>.
          </p>
        </div>
        <a className="action-link" href={dashboardUrl} target="_blank" rel="noreferrer">
          <ExternalLink size={16} aria-hidden="true" />
          Abrir en pestaña nueva
        </a>
      </div>

      <div className="monitor-frame-wrap">
        <iframe
          className="monitor-frame"
          src={dashboardUrl}
          title="Monitor ambiental IoT UT3"
          allow="serial"
        />
      </div>
    </section>
  )
}
