<template>
  <div class="mini-historial-cancha-container">
    <!-- Subheader: Información de la Cancha y Mini Historial -->
    <div
      style="
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 1rem;
        background: var(--color-background-secondary);
        padding: 10px 14px;
        border-radius: 10px;
        border: 1px solid var(--color-border-tertiary);
      "
    >
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
        <i class="ti ti-map-pin" style="color: #0f6e56; font-size: 16px"></i>
        <span style="font-size: 13px; font-weight: 600; color: var(--color-text-primary)">
          {{ canchaName }}
        </span>
        <span
          v-if="!loading && jornadas.length > 0"
          class="badge badge-gray"
          style="font-size: 10px; padding: 2px 8px"
        >
          Últimas {{ jornadas.length }} {{ jornadas.length === 1 ? "designación" : "designaciones" }}
        </span>
      </div>

      <div style="display: flex; align-items: center; gap: 8px">
        <span
          v-if="!loading && totalArbitrosUnicos > 0"
          class="badge badge-gray"
          style="font-size: 10px; padding: 2px 6px"
        >
          {{ totalArbitrosUnicos }} {{ totalArbitrosUnicos === 1 ? "árbitro registrado" : "árbitros registrados" }}
        </span>

        <!-- Botón Recargar -->
        <button
          type="button"
          class="btn"
          style="padding: 5px 8px; font-size: 12px; border-radius: 6px"
          title="Recargar mini historial"
          :disabled="loading"
          @click="fetchMiniHistorial"
        >
          <i
            class="ti ti-refresh"
            :style="loading ? 'animation: spin 1s linear infinite' : ''"
          ></i>
        </button>
      </div>
    </div>

    <!-- Buscador rápido por árbitro si hay resultados -->
    <div v-if="jornadas.length > 0" style="margin-bottom: 0.75rem">
      <div style="position: relative">
        <input
          v-model="searchFilter"
          type="text"
          placeholder="Filtrar árbitro por nombre o categoría..."
          class="form-input"
          style="height: 34px; font-size: 12px; padding-left: 30px; width: 100%"
        />
        <i
          class="ti ti-search"
          style="
            position: absolute;
            left: 10px;
            top: 9px;
            font-size: 13px;
            color: var(--color-text-secondary);
          "
        ></i>
        <button
          v-if="searchFilter"
          type="button"
          @click="searchFilter = ''"
          style="
            position: absolute;
            right: 8px;
            top: 8px;
            background: transparent;
            border: none;
            color: var(--color-text-secondary);
            cursor: pointer;
          "
        >
          <i class="ti ti-x" style="font-size: 13px"></i>
        </button>
      </div>
    </div>

    <!-- Estado: Cargando -->
    <div
      v-if="loading"
      style="
        text-align: center;
        padding: 2.5rem 1rem;
        color: var(--color-text-secondary);
        font-size: 13px;
      "
    >
      <i
        class="ti ti-loader"
        style="
          font-size: 24px;
          animation: spin 1s linear infinite;
          display: inline-block;
          margin-bottom: 8px;
          color: var(--color-primary);
        "
      ></i>
      <div>Cargando últimas designaciones en {{ canchaName }}...</div>
    </div>

    <!-- Estado: Error -->
    <div
      v-else-if="error"
      class="alert alert-red"
      style="
        background: #fcebeb;
        color: #a32d2d;
        border: 1px solid #f5c2c2;
        padding: 12px;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      "
    >
      <div style="display: flex; align-items: center; gap: 8px">
        <i class="ti ti-alert-triangle" style="font-size: 16px"></i>
        <span>{{ error }}</span>
      </div>
      <button class="btn" style="padding: 4px 8px; font-size: 11px" @click="fetchMiniHistorial">
        Reintentar
      </button>
    </div>

    <!-- Estado: Sin designaciones anteriores -->
    <div
      v-else-if="jornadas.length === 0"
      style="
        background: var(--color-background-secondary);
        border: 1px dashed var(--color-border-primary);
        border-radius: 10px;
        padding: 2.5rem 1.5rem;
        text-align: center;
        color: var(--color-text-secondary);
      "
    >
      <i
        class="ti ti-history-off"
        style="font-size: 32px; color: var(--color-text-secondary); margin-bottom: 8px; display: inline-block"
      ></i>
      <div style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin-bottom: 4px">
        Sin designaciones anteriores
      </div>
      <div style="font-size: 12px; max-width: 420px; margin: 0 auto; line-height: 1.5">
        No se encontraron designaciones anteriores registradas para la cancha
        <strong>{{ canchaName }}</strong>.
      </div>
    </div>

    <!-- Lista: Las 3 Últimas Designaciones (Mini Historial) -->
    <div
      v-else
      style="
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 380px;
        overflow-y: auto;
        padding-right: 4px;
      "
    >
      <div
        v-if="filteredJornadas.length === 0"
        style="
          text-align: center;
          padding: 1.5rem;
          font-size: 12px;
          color: var(--color-text-secondary);
        "
      >
        No hay coincidencias para "{{ searchFilter }}".
      </div>

      <div
        v-for="(jornada, jIdx) in filteredJornadas"
        :key="jornada.idDesignacion || jornada.id || jIdx"
        class="card"
        style="
          padding: 12px 14px;
          background: var(--color-background-primary);
          border: 1px solid var(--color-border-tertiary);
          border-radius: 8px;
        "
      >
        <!-- Cabecera de la Jornada -->
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 1px solid var(--color-border-tertiary);
          "
        >
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
            <span
              style="
                font-size: 13px;
                font-weight: 600;
                color: var(--color-text-primary);
                display: flex;
                align-items: center;
                gap: 5px;
              "
            >
              <i class="ti ti-calendar-event" style="color: var(--color-primary)"></i>
              {{ formatFecha(jornada.fecha) }}
            </span>
            <span
              v-if="jIdx === 0"
              class="badge badge-gray"
              style="font-size: 10px; padding: 1px 6px"
            >
              1° anterior
            </span>
            <span
              v-else
              class="badge badge-gray"
              style="font-size: 10px; padding: 1px 6px"
            >
              {{ jIdx + 1 }}° anterior
            </span>
            <span
              v-if="isPreviousSaturday(jornada.fecha)"
              class="badge"
              style="
                background: #fef3c7;
                color: #92400e;
                border: 1px solid #fde68a;
                font-size: 10px;
                padding: 1px 6px;
              "
              title="Esta fecha fue el sábado inmediatamente anterior a la designación que estás editando"
            >
              ⚠️ Sábado anterior
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 8px">
            <span style="font-size: 11px; color: var(--color-text-secondary)">
              {{ jornada.cantidadPartidos || 0 }} {{ jornada.cantidadPartidos === 1 ? "partido" : "partidos" }}
            </span>
            <span
              class="badge"
              :style="getStatusBadgeStyle(jornada.estadoDesignacion)"
            >
              {{ getStatusLabel(jornada.estadoDesignacion) }}
            </span>
          </div>
        </div>

        <!-- Árbitros designados en esta jornada -->
        <div
          v-if="!jornada.arbitrosDesignados || jornada.arbitrosDesignados.length === 0"
          style="
            font-size: 11px;
            color: var(--color-text-secondary);
            font-style: italic;
            padding: 4px 0;
          "
        >
          Sin árbitros registrados para esta jornada.
        </div>

        <div
          v-else
          style="
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
            gap: 8px;
          "
        >
          <div
            v-for="arbItem in jornada.arbitrosDesignados"
            :key="getArbitroId(arbItem)"
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding: 8px 10px;
              background: var(--color-background-secondary);
              border-radius: 6px;
              border: 1px solid var(--color-border-tertiary);
              gap: 8px;
            "
          >
            <!-- Info Árbitro -->
            <div style="display: flex; align-items: center; gap: 8px; min-width: 0">
              <div
                class="arb-avatar"
                style="
                  width: 28px;
                  height: 28px;
                  font-size: 10px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 600;
                  flex-shrink: 0;
                  background: #e0f2fe;
                  color: #0369a1;
                "
              >
                {{ getInitials(arbItem) }}
              </div>
              <div style="min-width: 0">
                <div
                  style="
                    font-size: 12px;
                    font-weight: 600;
                    color: var(--color-text-primary);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                  "
                  :title="getRefereeFullName(arbItem)"
                >
                  {{ getRefereeFullName(arbItem) }}
                </div>
                <div
                  style="
                    font-size: 10px;
                    color: var(--color-text-secondary);
                    display: flex;
                    gap: 4px;
                    align-items: center;
                  "
                >
                  <span>{{ getRefereeCategoria(arbItem) }}</span>
                  <span v-if="arbItem.partidosDirigidos">·</span>
                  <span v-if="arbItem.partidosDirigidos">
                    {{ arbItem.partidosDirigidos }} part.
                  </span>
                </div>
              </div>
            </div>

            <!-- Acciones / Estado -->
            <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0">
              <!-- Ya asignado hoy -->
              <span
                v-if="isCurrentlyAssigned(getArbitroId(arbItem))"
                class="badge badge-success"
                style="font-size: 9px; padding: 2px 6px"
                title="Ya está asignado a la designación en curso"
              >
                <i class="ti ti-check" style="margin-right: 2px"></i>Asignado hoy
              </span>

              <!-- Botón Asignar -->
              <button
                v-else
                type="button"
                class="btn"
                style="
                  font-size: 11px;
                  padding: 3px 8px;
                  border-radius: 5px;
                  background: #eef2ff;
                  color: #4f46e5;
                  border: 1px solid #c7d2fe;
                  font-weight: 500;
                  cursor: pointer;
                  white-space: nowrap;
                  display: flex;
                  align-items: center;
                  gap: 3px;
                "
                :disabled="assigning"
                @click="onAssignReferee(getArbitroId(arbItem))"
                title="Asignar a la designación actual"
              >
                <i
                  v-if="assigningRefereeId === getArbitroId(arbItem)"
                  class="ti ti-loader"
                  style="animation: spin 1s linear infinite; font-size: 12px"
                ></i>
                <i v-else class="ti ti-plus" style="font-size: 12px"></i>
                <span>Asignar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import {
  state,
  formatFecha,
  loadArbitrosDesignados,
  getDayOfWeekLocal,
  getLocalDateString,
  getEstadoDesignacionInfo,
  sortDesignaciones,
} from "../store";
import canchaService from "../services/canchaService";

const props = defineProps({
  canchaId: {
    type: [Number, String],
    default: null,
  },
  canchaName: {
    type: String,
    default: "Cancha",
  },
  currentDesignacionId: {
    type: [Number, String],
    default: null,
  },
  currentFecha: {
    type: String,
    default: "",
  },
  assignedReferees: {
    type: Array,
    default: () => [],
  },
  availableReferees: {
    type: Array,
    default: () => [],
  },
  assigning: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["assign-referee"]);

const loading = ref(false);
const error = ref("");
const jornadas = ref([]);
const searchFilter = ref("");
const assigningRefereeId = ref(null);

const getArbitroId = (arbItem) => {
  const id = arbItem?.arbitro?.idArbitro || arbItem?.idArbitro || arbItem?.arbitro?.id || arbItem?.id;
  return id !== undefined && id !== null ? (isNaN(Number(id)) ? id : Number(id)) : null;
};

const getRefereeFullName = (arbItem) => {
  const nombre = arbItem?.arbitro?.nombre || arbItem?.nombre || "";
  const apellido = arbItem?.arbitro?.apellido || arbItem?.apellido || "";
  return `${nombre} ${apellido}`.trim() || "Árbitro";
};

const getRefereeCategoria = (arbItem) => {
  return arbItem?.arbitro?.categoria || arbItem?.categoria || arbItem?.arbitro?.rol || "Árbitro";
};

const getInitials = (arbItem) => {
  const nombre = arbItem?.arbitro?.nombre || arbItem?.nombre || "";
  const apellido = arbItem?.arbitro?.apellido || arbItem?.apellido || "";
  const n = nombre.charAt(0).toUpperCase();
  const a = apellido.charAt(0).toUpperCase();
  return `${n}${a}` || "A";
};

const isCurrentlyAssigned = (arbitroId) => {
  if (!arbitroId || !props.assignedReferees) return false;
  return props.assignedReferees.some(
    (asg) => String(getArbitroId(asg)) === String(arbitroId),
  );
};

const isPreviousSaturday = (pastFechaStr) => {
  if (!pastFechaStr || !props.currentFecha) return false;
  const pastDay = getDayOfWeekLocal(pastFechaStr);
  const currentDay = getDayOfWeekLocal(props.currentFecha);
  if (currentDay !== 6 || pastDay !== 6) return false;

  try {
    const pStr = getLocalDateString(pastFechaStr);
    const cStr = getLocalDateString(props.currentFecha);
    const [y1, m1, d1] = pStr.split("-").map(Number);
    const [y2, m2, d2] = cStr.split("-").map(Number);
    const dPast = new Date(y1, m1 - 1, d1);
    const dCurr = new Date(y2, m2 - 1, d2);
    const diffMs = dCurr.getTime() - dPast.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 8;
  } catch {
    return false;
  }
};

const getStatusLabel = (estado) => {
  const info = getEstadoDesignacionInfo(estado);
  return info?.label || "Registrada";
};

const getStatusBadgeStyle = (estado) => {
  switch (Number(estado)) {
    case 1:
      return "background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; font-size: 10px; padding: 1px 6px;";
    case 2:
      return "background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; font-size: 10px; padding: 1px 6px;";
    case 3:
      return "background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; font-size: 10px; padding: 1px 6px;";
    case 4:
      return "background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; font-size: 10px; padding: 1px 6px;";
    default:
      return "background: #fef3c7; color: #b45309; border: 1px solid #fde68a; font-size: 10px; padding: 1px 6px;";
  }
};

const onAssignReferee = (arbitroId) => {
  if (!arbitroId) return;
  assigningRefereeId.value = arbitroId;
  emit("assign-referee", arbitroId);
  setTimeout(() => {
    assigningRefereeId.value = null;
  }, 1200);
};

const fetchMiniHistorial = async () => {
  loading.value = true;
  error.value = "";
  try {
    let resolvedCanchaId = props.canchaId;
    if (!resolvedCanchaId && props.canchaName && state.canchas) {
      const c = state.canchas.find(
        (item) => (item.nombre || item.nombreCancha) === props.canchaName,
      );
      if (c) resolvedCanchaId = c.idCancha || c.id;
    }

    // 1. Obtener designaciones de esta cancha (API + local)
    let apiDesignaciones = [];
    if (resolvedCanchaId) {
      try {
        const pageData = await canchaService.getDesignacionesByCancha(
          resolvedCanchaId,
          0,
          20,
        );
        const content = Array.isArray(pageData)
          ? pageData
          : pageData?.content || pageData?.data || [];
        apiDesignaciones = content.map(
          (item) => item.Designacion || item.designacion || item,
        );
      } catch (err) {
        console.warn("Aviso al consultar canchaService.getDesignacionesByCancha:", err);
      }
    }

    const localCandidates = [
      ...(state.designacionesFinalizadas || []),
      ...(state.designacionesAceptadas || []),
      ...(state.designaciones || []),
      ...(state.designacionesSuspendidas || []),
      ...(state.designacionesIncompletas || []),
    ];

    const localDesignaciones = localCandidates.filter((d) => {
      const cid = d.idCancha || d.canchaId || d.cancha?.idCancha || d.cancha?.id;
      const cname = d.cancha?.nombreCancha || d.cancha?.nombre;
      if (resolvedCanchaId && cid && Number(cid) === Number(resolvedCanchaId)) {
        return true;
      }
      if (props.canchaName && cname && cname.toLowerCase() === props.canchaName.toLowerCase()) {
        return true;
      }
      return false;
    });

    // Desduplicar y excluir la actual
    const mergedMap = new Map();
    [...apiDesignaciones, ...localDesignaciones].forEach((d) => {
      if (!d) return;
      const id = d.idDesignacion || d.id;
      if (!id) return;
      if (String(id) === String(props.currentDesignacionId)) return;
      if (!mergedMap.has(String(id))) {
        mergedMap.set(String(id), { ...d });
      }
    });

    const allPast = Array.from(mergedMap.values());
    const sorted = sortDesignaciones(allPast);

    // Filtrar estrictamente designaciones anteriores a la fecha actual si está definida
    let filteredOlder = sorted;
    if (props.currentFecha) {
      const currStr = getLocalDateString(props.currentFecha);
      filteredOlder = sorted.filter((d) => getLocalDateString(d.fecha) < currStr);
    }

    // Tomar ÚNICAMENTE las últimas 3 designaciones para el mini historial
    const last3 = filteredOlder.slice(0, 3);

    // Cargar árbitros asignados de las 3 designaciones
    await Promise.all(
      last3.map(async (des) => {
        const id = des.idDesignacion || des.id;
        if (des.arbitrosDesignados && des.arbitrosDesignados.length > 0) {
          return;
        }
        if (state.arbitrosDesignadosMap[id] && state.arbitrosDesignadosMap[id].length > 0) {
          des.arbitrosDesignados = state.arbitrosDesignadosMap[id];
          return;
        }
        try {
          const arbs = await loadArbitrosDesignados(id);
          des.arbitrosDesignados = arbs || [];
        } catch {
          des.arbitrosDesignados = [];
        }
      }),
    );

    jornadas.value = last3;
  } catch (err) {
    console.error("Error al cargar mini historial:", err);
    error.value = "Ocurrió un error al consultar las últimas designaciones.";
  } finally {
    loading.value = false;
  }
};

const totalArbitrosUnicos = computed(() => {
  const ids = new Set();
  jornadas.value.forEach((j) => {
    (j.arbitrosDesignados || []).forEach((a) => {
      const id = getArbitroId(a);
      if (id) ids.add(id);
    });
  });
  return ids.size;
});

const filteredJornadas = computed(() => {
  if (!searchFilter.value.trim()) return jornadas.value;
  const q = searchFilter.value.toLowerCase().trim();
  return jornadas.value.map((j) => {
    const filteredArbs = (j.arbitrosDesignados || []).filter((a) => {
      const name = getRefereeFullName(a).toLowerCase();
      const cat = getRefereeCategoria(a).toLowerCase();
      return name.includes(q) || cat.includes(q);
    });
    return {
      ...j,
      arbitrosDesignados: filteredArbs,
    };
  }).filter((j) => j.arbitrosDesignados.length > 0);
});

onMounted(() => {
  fetchMiniHistorial();
});

watch(
  () => [props.canchaId, props.canchaName, props.currentDesignacionId, props.currentFecha],
  () => {
    fetchMiniHistorial();
  },
);
</script>

<style scoped>
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
