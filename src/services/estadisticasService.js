import api from "./api";

/**
 * Obtener estadísticas globales de designaciones en un rango de fechas.
 * @param {string} inicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} fin - Fecha fin (YYYY-MM-DD)
 */
const getEstadisticas = (inicio, fin) => {
  const params = {};
  if (inicio) params.inicio = inicio;
  if (fin) params.fin = fin;
  return api.get("/designaciones/estadisticas", { params }).then((r) => r.data);
};

/**
 * Obtener estadísticas detalladas de un árbitro específico en un rango de fechas.
 * @param {number|string} idArbitro - Identificador del árbitro
 * @param {string} inicio - Fecha inicio (YYYY-MM-DD)
 * @param {string} fin - Fecha fin (YYYY-MM-DD)
 * @param {string} [orden] - Dirección del orden (DESC o ASC)
 * @param {number} [page] - Número de página (0-indexed)
 * @param {number} [size] - Tamaño de página
 */
/**
 * Obtener estadísticas detalladas de un árbitro específico en un rango de fechas.
 * Soporta filtros avanzados: estado, canchas múltiples, ordenamiento y paginación.
 * @param {number|string} idArbitro - Identificador del árbitro
 * @param {Object|string} [opcionesOInicio] - Objeto de opciones o fecha inicio (YYYY-MM-DD)
 * @param {string} [fin] - Fecha fin si se usa firma posicional
 * @param {string} [orden] - Dirección del orden (DESC o ASC)
 * @param {number} [page] - Número de página (0-indexed)
 * @param {number} [size] - Tamaño de página
 */
const getEstadisticasArbitro = async (
  idArbitro,
  opcionesOInicio,
  fin,
  orden = "DESC",
  page = 0,
  size = 10,
) => {
  const params = {};

  if (typeof opcionesOInicio === "object" && opcionesOInicio !== null) {
    const opts = opcionesOInicio;
    if (opts.inicio) params.inicio = opts.inicio;
    if (opts.fin) params.fin = opts.fin;
    if (opts.estado !== undefined && opts.estado !== null && opts.estado !== "") {
      params.estado = opts.estado;
    }
    if (Array.isArray(opts.idsCanchas) && opts.idsCanchas.length > 0) {
      params.idsCanchas = opts.idsCanchas.join(",");
    } else if (opts.idsCanchas) {
      params.idsCanchas = opts.idsCanchas;
    }
    if (opts.orden) params.orden = opts.orden;
    if (opts.page !== undefined && opts.page !== null) params.page = opts.page;
    if (opts.size !== undefined && opts.size !== null) params.size = opts.size;
  } else {
    // Compatibilidad posicional previa
    if (opcionesOInicio) params.inicio = opcionesOInicio;
    if (fin) params.fin = fin;
    if (orden) params.orden = orden;
    if (page !== undefined && page !== null) params.page = page;
    if (size !== undefined && size !== null) params.size = size;
  }

  return await api
    .get(`/designaciones/estadisticas/arbitro/${idArbitro}`, { params })
    .then((r) => r.data);
};

/**
 * Obtener comparación de estadísticas de varios árbitros.
 * @param {Array<number|string>} idsArbitros - IDs de los árbitros a comparar
 * @param {number} [mesInicio] - Mes de inicio (1-12)
 * @param {number} [mesFin] - Mes de fin (1-12)
 */
const getComparacionArbitros = (idsArbitros, mesInicio, mesFin) => {
  const params = { idsArbitros: idsArbitros.join(",") };
  if (mesInicio !== undefined && mesInicio !== null) params.mesInicio = mesInicio;
  if (mesFin !== undefined && mesFin !== null) params.mesFin = mesFin;
  return api.get("/designaciones/estadisticas/comparacion", { params }).then((r) => r.data);
};

const getEstadisticasMe = async (
  inicio,
  fin,
  orden = "DESC",
  page = 0,
  size = 10,
) => {
  const params = {};
  if (inicio) params.inicio = inicio;
  if (fin) params.fin = fin;
  if (orden) params.orden = orden;
  if (page !== undefined && page !== null) params.page = page;
  if (size !== undefined && size !== null) params.size = size;
  return await api
    .get("/arbitros/me/estadisticas", { params })
    .then((r) => r.data);
};

/**
 * Obtener estadísticas de canchas por árbitro con filtros avanzados y paginación.
 * @param {number|string} idArbitro - Identificador del árbitro
 * @param {Object} [filtros={}] - Opciones de filtrado
 * @param {string} [filtros.inicio] - Fecha inicio (YYYY-MM-DD)
 * @param {string} [filtros.fin] - Fecha fin (YYYY-MM-DD)
 * @param {number} [filtros.estado] - Estado de designación
 * @param {string} [filtros.sortBy] - Campo de ordenamiento (partidos, designaciones, etc.)
 * @param {number} [filtros.page] - Número de página (0-indexed)
 * @param {number} [filtros.size] - Tamaño de página
 */
const getEstadisticasCanchasArbitro = async (idArbitro, filtros = {}) => {
  const params = {};
  if (filtros.inicio) params.inicio = filtros.inicio;
  if (filtros.fin) params.fin = filtros.fin;
  if (filtros.estado !== undefined && filtros.estado !== null && filtros.estado !== "") {
    params.estado = filtros.estado;
  }
  if (filtros.sortBy) params.sortBy = filtros.sortBy;
  if (filtros.page !== undefined && filtros.page !== null) params.page = filtros.page;
  if (filtros.size !== undefined && filtros.size !== null) params.size = filtros.size;

  return await api
    .get(`/estadisticas/arbitro/${idArbitro}/canchas`, { params })
    .then((r) => r.data);
};

export default {
  getEstadisticas,
  getEstadisticasArbitro,
  getEstadisticasCanchasArbitro,
  getEstadisticasMe,
  getComparacionArbitros,
};
