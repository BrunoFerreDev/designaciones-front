import { state } from "./state";
import * as authService from "../services/authService";
import router from "../router";

export * from "./roles";

export const loginUser = async (username, password) => {
  try {
    const response = await authService.login(username, password);

    if (response.status && response.jwt) {
      const rawRoles = response.roles;
      const parsedRoles = Array.isArray(rawRoles)
        ? rawRoles
        : rawRoles
        ? Array.from(rawRoles)
        : [];

      const cleanRolesList = parsedRoles.map((r) =>
        typeof r === "string" ? r.replace(/^ROLE_/i, "").toUpperCase() : "",
      );

      const hasPortalAccess =
        cleanRolesList.includes("SUPERUSER") ||
        cleanRolesList.some((r) =>
          ["PRESIDENTE", "SECRETARIO", "DESIGNADOR"].includes(r),
        );

      if (!hasPortalAccess) {
        return {
          success: false,
          message:
            "Acceso restringido: Este sistema es exclusivo para Designadores, Presidente y Secretaría.",
        };
      }

      const userData = {
        username: response.username,
        nombreCompleto: response.nombreCompleto || response.username,
        roles: parsedRoles,
        idArbitro: response.idArbitro || null,
      };

      localStorage.setItem("jwt_token", response.jwt);
      localStorage.setItem("user", JSON.stringify(userData));

      state.token = response.jwt;
      state.user = userData;
      state.isAuthenticated = true;

      router.push("/");
      return { success: true };
    } else {
      return {
        success: false,
        message: response.message || "Error en el inicio de sesión",
      };
    }
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      message:
        error.response?.data?.message || "Error al conectar con el servidor",
    };
  }
};

export const logoutUser = async () => {
  try {
    await authService.logout();
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    localStorage.clear();
    sessionStorage.clear();

    state.token = null;
    state.user = null;
    state.isAuthenticated = false;

    // Limpiar estado en memoria
    state.canchas = [];
    state.arbitros = [];
    state.arbitrosNoDisponibles = [];
    state.designaciones = [];
    state.designacionesIncompletas = [];
    state.designacionesFinalizadas = [];
    state.designacionesAConfirmar = [];
    state.designacionesAceptadas = [];
    state.designacionesSuspendidas = [];
    state.designacionesArbitros = [];
    state.arbitrosDesignadosMap = {};
    state.suspensiones = [];

    router.push("/login");
  }
};
