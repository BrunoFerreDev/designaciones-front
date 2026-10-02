import { state } from "./state";

export const ADMIN_ROLES = ["SUPERUSER", "PRESIDENTE", "SECRETARIO", "DESIGNADOR"];

export const cleanRole = (role) => {
  if (!role || typeof role !== "string") return "";
  return role.replace(/^ROLE_/i, "").toUpperCase();
};

export const getUserRoles = () => {
  const roles = state.user?.roles;
  if (!roles) return [];
  const list = Array.isArray(roles) ? roles : Array.from(roles);
  return list.map(cleanRole);
};

export const isSuperuser = () => {
  return getUserRoles().includes("SUPERUSER");
};

export const hasRole = (role) => {
  const userRoles = getUserRoles();
  if (userRoles.includes("SUPERUSER")) return true;
  const target = cleanRole(role);
  return userRoles.includes(target);
};

export const hasAnyRole = (roles = []) => {
  const userRoles = getUserRoles();
  if (userRoles.includes("SUPERUSER")) return true;
  return roles.some((r) => userRoles.includes(cleanRole(r)));
};

export const isAdmin = () => {
  return isSuperuser() || hasAnyRole(ADMIN_ROLES);
};

export const isArbitro = () => {
  // Este proyecto es exclusivo para Designador, Presidente y Secretario
  return false;
};

export const isAuthorizedPortalUser = () => {
  return isSuperuser() || hasAnyRole(ADMIN_ROLES);
};

export const canManageDesignaciones = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "DESIGNADOR"]);
};

export const canManageCanchas = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "SECRETARIO"]);
};

export const canManageArbitros = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "SECRETARIO"]);
};

export const canManageSuspensiones = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "SECRETARIO"]);
};

export const canAccessComparador = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "DESIGNADOR"]);
};

export const canViewAranceles = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "SECRETARIO", "DESIGNADOR"]);
};

export const canRegisterHistorico = () => {
  return hasAnyRole(["SUPERUSER", "PRESIDENTE", "DESIGNADOR"]);
};

export const getUserRoleLabel = () => {
  const roles = getUserRoles();
  if (roles.includes("SUPERUSER")) return "Superusuario";
  if (roles.includes("PRESIDENTE")) return "Presidente";
  if (roles.includes("SECRETARIO")) return "Secretario";
  if (roles.includes("DESIGNADOR")) return "Designador";
  return roles[0] || "Usuario";
};

