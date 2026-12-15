// =====================================================================
// CONFIGURACIÓN DEL PROYECTO
// 1. Copia este archivo como config.js y rellena tus datos.
// 2. config.js está en .gitignore: NO se sube a GitHub.
// =====================================================================
const CONFIG = {
  // Datos de la pareja y de la PYME cliente
  PAREJA: "pareja04",
  EMPRESA: "Quesería Artesanal Montes de Zamora S.L.",

  // Supabase > Project Settings > API (o Connect)
  SUPABASE_URL: "https://TU-PROYECTO.supabase.co",
  // Usa SOLO la clave pública (publishable "sb_publishable_..." o la antigua "anon").
  // NUNCA pongas aquí la clave secreta (secret / service_role).
  SUPABASE_KEY: "TU_CLAVE_PUBLICA",
  TABLA: "telemetria",

  // Puerto serie (debe coincidir con la Micro:bit de la UT2)
  BAUDIOS: 115200,

  // Número máximo de puntos visibles en la gráfica
  MAX_PUNTOS: 30,
};
