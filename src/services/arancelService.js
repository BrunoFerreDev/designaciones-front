import api from "./api";

/**
 * Consulta de aranceles vigentes por cancha y categoría.
 * Endpoint: GET /aranceles/vigentes
 * Roles autorizados: DESIGNADOR, PRESIDENTE, SECRETARIO, SUPERUSER
 */
export const getArancelesVigentes = () =>
  api.get("/aranceles").then((r) => r.data.content);

export default {
  getArancelesVigentes,
};

