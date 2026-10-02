import { state, ROLES_ARB } from "./state";
import { getCancha, getArbitro } from "./helpers";

export const openModal = (type, id = null, data = null) => {
  state.modal = { type, id, data };
  state.selectedArbitros = [];
  if (type === "editCancha" && id) {
    const cancha = getCancha(id);
    state.form = {
      nombreCancha: cancha.nombreCancha || cancha.nombre || "",
      categoria: cancha.categoria || "FUTBOL_11",
      fueraDeJuego: Boolean(cancha.fueraDeJuego),
      estado: cancha.estado !== undefined ? Boolean(cancha.estado) : true,
      necesitaViaje: Boolean(cancha.necesitaViaje),
      ...cancha,
    };
  } else if (type === "addCancha") {
    state.form = {
      nombreCancha: "",
      categoria: "FUTBOL_11",
      fueraDeJuego: false,
      estado: true,
      necesitaViaje: false,
    };
  } else if (type === "editArbitro" && id) {
    const a = getArbitro(id) || {};
    const activo = (a.estadoSistema !== undefined ? a.estadoSistema : a.estado) !== false;
    const rawRole = a.rol || a.roles?.[0] || "ARBITRO";
    const cleanRole = ["PRESIDENTE", "SECRETARIO", "DESIGNADOR", "ARBITRO"].includes(String(rawRole).toUpperCase())
      ? String(rawRole).toUpperCase()
      : "ARBITRO";
    state.form = {
      ...a,
      rol: cleanRole,
      estadoSistema: activo,
      estado: activo,
      tieneAuto: Boolean(a.tieneAuto),
    };
  } else if (type === "addArbitro") {
    state.form = {
      rol: "ARBITRO",
      categoria: "INICIAL",
      talleCamiseta: "M",
      talleShort: "M",
      estadoSistema: true,
      estado: true,
      disponibleSabado: true,
      disponibleDomingo: true,
      tieneAuto: false,
      nombre: "",
      apellido: "",
      whatsapp: "",
    };
  } else if (type === "addDesignacion") {
    state.form = { cantidadPartidos: 1, etapaCampeonato: "FECHA_NORMAL", detalle: "" }; // defaults para designación
  } else if (type === "manageReferees" && id) {
    state.form = { idDesignacion: id };
  } else if ((type === "editDesignacion" || type === "changeStatus" || type === "cambiarEstado") && id) {
    const list = [
      ...state.designacionesIncompletas,
      ...state.designaciones,
      ...state.designacionesFinalizadas,
      ...state.designacionesAConfirmar,
      ...(state.designacionesAceptadas || []),
    ];
    let des = list.find((d) => (d.idDesignacion || d.id) === id);
    if (!des && data) {
      des = data;
    }
    if (des) {
      const canchaId =
        des.idCancha ||
        des.canchaId ||
        (des.cancha ? des.cancha.idCancha || des.cancha.id : null);
      let formattedFecha = des.fecha || "";
      if (formattedFecha && formattedFecha.includes("T")) {
        const parts = formattedFecha.split(":");
        if (parts.length > 2) {
          formattedFecha = parts.slice(0, 2).join(":");
        }
      }
      state.form = {
        idDesignacion: id,
        canchaId: canchaId,
        fecha: formattedFecha,
        cantidadPartidos: des.cantidadPartidos || 1,
        etapaCampeonato:
          des.etapaCampeonato || des.etapaTorneo || "FECHA_NORMAL",
        detalle:
          des.detalleDesignacion ||
          des.detalle ||
          des.observacion ||
          des.observaciones ||
          des.motivo ||
          "",
        detalleDesignacion:
          des.detalleDesignacion ||
          des.detalle ||
          des.observacion ||
          des.observaciones ||
          des.motivo ||
          "",
        editable: des.editable !== undefined ? des.editable : true,
        estadoDesignacion:
          data?.targetState !== undefined
            ? data.targetState
            : (des.estadoDesignacion !== undefined ? des.estadoDesignacion : 0),
      };
    } else {
      state.form = {};
    }
  } else {
    state.form = {};
  }
};

export const closeModal = () => {
  state.modal = null;
};
