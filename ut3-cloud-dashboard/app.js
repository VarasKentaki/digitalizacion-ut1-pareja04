// =====================================================================
// UT3 · Monitor IoT: Micro:bit -> Web Serial -> Supabase (cloud) + Chart.js
// Digitalización aplicada II (2º DAW)
//
// Flujo:  Micro:bit (mist/edge) --USB serie--> navegador (fog) --HTTPS--> Supabase (cloud)
//
// La parte de Web Serial ya está resuelta. Vuestro trabajo está en los
// bloques marcados con TODO (buscad "TODO" en el archivo).
// =====================================================================

// ---------- Configuración (config.js) con valores por defecto ----------
// Si todavía no existe config.js, la página funciona igual en modo simulación,
// pero no envía nada a la nube.
const CONFIG_DEFECTO = {
  PAREJA: "pareja00", EMPRESA: "(sin configurar)",
  SUPABASE_URL: "https://TU-PROYECTO.supabase.co", SUPABASE_KEY: "TU_CLAVE_PUBLICA",
  TABLA: "telemetria", BAUDIOS: 115200, MAX_PUNTOS: 30,
};
const CFG = Object.assign({}, CONFIG_DEFECTO, typeof CONFIG !== "undefined" ? CONFIG : {});
CFG.SUPABASE_URL = String(CFG.SUPABASE_URL || "").trim().replace(/\/+$/, "");
CFG.SUPABASE_KEY = String(CFG.SUPABASE_KEY || "").trim();
const hayConfig = typeof CONFIG !== "undefined";
const nubeConfigurada =
  Boolean(CFG.SUPABASE_URL && CFG.SUPABASE_KEY) &&
  !CFG.SUPABASE_URL.includes("TU-PROYECTO") &&
  CFG.SUPABASE_KEY !== "TU_CLAVE_PUBLICA";

// ---------- Referencias a la interfaz ----------
const $ = (id) => document.getElementById(id);
const ui = {
  conectar: $("btnConectar"), simular: $("btnSimular"), desconectar: $("btnDesconectar"),
  estado: $("estado"), empresa: $("empresa"),
  temp: $("kpiTemp"), lux: $("kpiLux"), acc: $("kpiAcc"), alert: $("kpiAlert"), cajaAlerta: $("kpiAlertaCaja"),
  ok: $("cntOk"), error: $("cntError"), log: $("log"),
};
let contadorOk = 0, contadorError = 0;
let puerto = null, lector = null, temporizadorSimulacion = null, leyendo = false;

function pintarCabeceraEmpresa() {
  ui.empresa.textContent = "PYME: ";
  const emp = document.createElement("strong");
  emp.textContent = CFG.EMPRESA;
  const par = document.createElement("strong");
  par.textContent = CFG.PAREJA;
  ui.empresa.append(emp, " · Pareja: ", par);
}
pintarCabeceraEmpresa();
if (!hayConfig) {
  log("[INFO] No se ha encontrado config.js: copiad config.example.js como config.js. Mientras tanto podéis usar el modo simulación.");
} else if (!nubeConfigurada) {
  log("[INFO] Supabase sin configurar en config.js: los datos se muestran, pero no se envían a la nube.");
}

function log(mensaje) {
  const hora = new Date().toLocaleTimeString("es-ES");
  ui.log.textContent = `[${hora}] ${mensaje}\n` + ui.log.textContent;
}
function ponerEstado(texto, conectado) {
  ui.estado.textContent = texto;
  ui.conectar.disabled = conectado;
  ui.simular.disabled = conectado;
  ui.desconectar.disabled = !conectado;
}

// =====================================================================
// 1. GRÁFICA (Chart.js)
// =====================================================================
const grafica = new Chart($("grafica"), {
  type: "line",
  data: {
    labels: [],
    datasets: [
      {
        label: "Temperatura (°C)",
        data: [],
        yAxisID: "yTemp",
        borderColor: "#d9534f",
        backgroundColor: "rgba(217, 83, 79, 0.12)",
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.25,
      },
      {
        label: "Nivel de luz (0-255)",
        data: [],
        yAxisID: "yLux",
        borderColor: "#f0ad4e",
        backgroundColor: "rgba(240, 173, 78, 0.12)",
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.25,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: "index", intersect: false },
    scales: {
      yTemp: { type: "linear", position: "left", title: { display: true, text: "°C" } },
      yLux: { type: "linear", position: "right", min: 0, max: 255, grid: { drawOnChartArea: false }, title: { display: true, text: "Luz" } },
    },
  },
});

function actualizarGrafica(trama) {
  const hora = new Date().toLocaleTimeString("es-ES");
  grafica.data.labels.push(hora);
  grafica.data.datasets[0].data.push(trama.temp);
  grafica.data.datasets[1].data.push(trama.lux);

  while (grafica.data.labels.length > CFG.MAX_PUNTOS) {
    grafica.data.labels.shift();
    grafica.data.datasets[0].data.shift();
    grafica.data.datasets[1].data.shift();
  }

  grafica.update();
}

function actualizarKPIs(trama) {
  ui.temp.textContent = trama.temp;
  ui.lux.textContent = trama.lux;
  ui.acc.textContent = trama.acc;
  ui.alert.textContent = trama.alert ? "SÍ" : "NO";
  ui.cajaAlerta.classList.toggle("alerta", trama.alert === 1);
}

// =====================================================================
// 2. VALIDACIÓN DE LA TRAMA
// =====================================================================
function validarTrama(obj) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    return false;
  }

  const tempValida = typeof obj.temp === "number" && Number.isFinite(obj.temp);
  const luxValida =
    typeof obj.lux === "number" &&
    Number.isInteger(obj.lux) &&
    obj.lux >= 0 &&
    obj.lux <= 255;
  const accValida = typeof obj.acc === "number" && Number.isInteger(obj.acc);
  const alertValida = obj.alert === 0 || obj.alert === 1;

  return tempValida && luxValida && accValida && alertValida;
}

// =====================================================================
// 3. ENVÍO A LA NUBE (Fetch API + REST de Supabase)
// =====================================================================
async function enviarANube(trama) {
  const url = `${CFG.SUPABASE_URL}/rest/v1/${CFG.TABLA}`;
  const registro = {
    pareja: CFG.PAREJA,
    temp: trama.temp,
    lux: trama.lux,
    acc: trama.acc,
    alert: trama.alert,
  }; // created_at lo añade el servidor

  const controlador = typeof AbortController !== "undefined" ? new AbortController() : null;
  const temporizador = controlador ? setTimeout(() => controlador.abort(), 5000) : null;

  try {
    const respuesta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CFG.SUPABASE_KEY,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(registro),
      ...(controlador ? { signal: controlador.signal } : {}),
    });

    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      throw new Error(`HTTP ${respuesta.status}${detalle ? `: ${detalle}` : ""}`);
    }
  } finally {
    if (temporizador) clearTimeout(temporizador);
  }
}

// =====================================================================
// 4. PROCESADO DE CADA LÍNEA RECIBIDA (común a Micro:bit y simulación)
// =====================================================================
async function procesarLinea(linea) {
  linea = linea.trim();
  if (!linea) return;

  let trama;
  try {
    trama = JSON.parse(linea);
  } catch {
    log(`[AVISO] Línea ignorada (no es JSON): ${linea}`);
    return;
  }
  if (!validarTrama(trama)) {
    log(`[AVISO] Trama con formato incorrecto: ${linea}`);
    return;
  }

  actualizarKPIs(trama);
  actualizarGrafica(trama);

  if (!nubeConfigurada) return;   // sin Supabase configurado: solo se visualiza

  try {
    await enviarANube(trama);
    ui.ok.textContent = ++contadorOk;
    log(`[NUBE] Enviado: ${JSON.stringify(trama)}`);
  } catch (e) {
    ui.error.textContent = ++contadorError;
    log(`[ERROR] Error al enviar a la nube: ${e.message}`);
  }
}

// =====================================================================
// 5. LECTURA POR WEB SERIAL (ya resuelto)
// Requiere Chrome o Edge de escritorio y página servida desde localhost o HTTPS.
// =====================================================================
async function conectarMicrobit() {
  if (!("serial" in navigator)) {
    alert("Este navegador no admite Web Serial. Usa Chrome o Edge de escritorio (desde localhost o HTTPS).");
    return;
  }
  try {
    puerto = await navigator.serial.requestPort();          // el usuario elige el puerto
    await puerto.open({ baudRate: CFG.BAUDIOS });
    ponerEstado("Conectado a la Micro:bit", true);
    log("Puerto serie abierto");
    leyendo = true;
    leerPuerto();
  } catch (e) {
    log(`[ERROR] No se pudo abrir el puerto: ${e.message}`);
  }
}

async function leerPuerto() {
  const decodificador = new TextDecoderStream();
  const cierre = puerto.readable.pipeTo(decodificador.writable).catch(() => {});
  lector = decodificador.readable.getReader();
  let buffer = "";
  try {
    while (leyendo) {
      const { value, done } = await lector.read();
      if (done) break;
      buffer += value;
      const lineas = buffer.split("\n");   // cada trama termina en salto de línea
      buffer = lineas.pop();               // el último trozo puede estar incompleto
      for (const linea of lineas) await procesarLinea(linea);
    }
  } catch (e) {
    log(`[ERROR] Error de lectura: ${e.message}`);
  } finally {
    lector.releaseLock();
    await cierre;
    if (leyendo) {
      leyendo = false;
      lector = null;
      puerto = null;
      ponerEstado("Desconectado", false);
    }
  }
}

async function desconectar() {
  leyendo = false;
  if (temporizadorSimulacion) { clearInterval(temporizadorSimulacion); temporizadorSimulacion = null; }
  try {
    if (lector) await lector.cancel();
    if (puerto) await puerto.close();
  } catch { /* puerto ya cerrado */ }
  lector = null; puerto = null;
  ponerEstado("Desconectado", false);
  log("Lectura detenida");
}

// =====================================================================
// 6. MODO SIMULACIÓN (para probar sin placa: genera una trama cada 2 s)
// =====================================================================
function iniciarSimulacion() {
  ponerEstado("Simulando datos", true);
  log("Modo simulación: tramas inventadas cada 2 s");
  let t = 22;
  temporizadorSimulacion = setInterval(() => {
    t += (Math.random() - 0.45) * 1.2;
    const trama = {
      temp: Math.round(t),
      lux: Math.floor(100 + Math.random() * 60),
      acc: Math.floor(1000 + Math.random() * 80) + (Math.random() < 0.05 ? 700 : 0),
      alert: 0,
    };
    trama.alert = trama.temp > 28 || trama.acc > 1500 ? 1 : 0;
    procesarLinea(JSON.stringify(trama));
  }, 2000);
}

ui.conectar.addEventListener("click", conectarMicrobit);
ui.simular.addEventListener("click", iniciarSimulacion);
ui.desconectar.addEventListener("click", desconectar);
