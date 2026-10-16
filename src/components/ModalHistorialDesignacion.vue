<template>
  <div class="modal-content animate-fade-in">
    <!-- Header -->
    <div
      style="
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 1px solid var(--color-border-tertiary);
        padding-bottom: 1rem;
        margin-bottom: 1rem;
      "
    >
      <div>
        <h3
          style="
            font-size: 16px;
            font-weight: 600;
            color: var(--color-text-primary);
            margin-bottom: 4px;
            display: flex;
            align-items: center;
            gap: 6px;
          "
        >
          📜 Historial y Trazabilidad
        </h3>
        <div style="font-size: 12px; color: var(--color-text-secondary)">
          Cancha:
          <strong style="color: var(--color-text-primary)">{{
            canchaName
          }}</strong>
          · Designación #{{ designacionId }}
        </div>
      </div>
      <button
        @click="closeModal"
        class="btn"
        style="
          padding: 4px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: var(--color-text-secondary);
        "
      >
        <i class="ti ti-x" style="font-size: 20px"></i>
      </button>
    </div>

    <!-- Pestañas de Navegación -->
    <div class="tab-row" style="margin-bottom: 1.25rem">
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'estados' }]"
        @click="activeTab = 'estados'"
      >
        <i class="ti ti-timeline" style="margin-right: 6px"></i>Historial de Estados
        <span
          class="badge badge-gray"
          style="margin-left: 6px; font-size: 10px; padding: 1px 6px"
        >
          {{ estadosList.length }}
        </span>
      </button>
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'arbitros' }]"
        @click="activeTab = 'arbitros'"
      >
        <i class="ti ti-users" style="margin-right: 6px"></i>Trazabilidad de Árbitros
        <span
          class="badge badge-gray"
          style="margin-left: 6px; font-size: 10px; padding: 1px 6px"
        >
          {{ arbitrosList.length }}
        </span>
      </button>
    </div>

    <!-- Loading Spinner -->
    <div
      v-if="loading"
      style="
        text-align: center;
        padding: 3rem 1rem;
        color: var(--color-text-secondary);
        font-size: 13px;
      "
    >
      <i
        class="ti ti-loader"
        style="
          font-size: 26px;
          animation: spin 1s linear infinite;
          display: inline-block;
          margin-bottom: 8px;
        "
      ></i>
      <div>Cargando historial de la designación...</div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="errorMessage"
      class="alert alert-red mb-4"
      style="
        background: #fcebeb;
        color: #a32d2d;
        border: 0.5px solid #f5c2c2;
        padding: 12px;
        font-size: 12px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
      "
    >
      <i class="ti ti-alert-circle text-base"></i>
      <span>{{ errorMessage }}</span>
      <button
        @click="loadData"
        class="btn text-xs ml-auto"
        style="padding: 2px 8px"
      >
        Reintentar
      </button>
    </div>

    <div v-else>
      <!-- TAB 1: HISTORIAL DE ESTADOS (TIMELINE VERTICAL) -->
      <div v-show="activeTab === 'estados'">
        <div
          v-if="estadosList.length === 0"
          style="
            background: var(--color-background-secondary);
            border: 1px dashed var(--color-border-primary);
            border-radius: 8px;
            padding: 2.5rem 1rem;
            text-align: center;
            color: var(--color-text-secondary);
            font-size: 13px;
          "
        >
          <i class="ti ti-history-off text-2xl mb-1 block opacity-50"></i>
          No hay cambios de estado registrados para esta designación.
        </div>

        <div v-else class="timeline-container">
          <div
            v-for="(item, idx) in estadosList"
            :key="item.idHistorialEstado || idx"
            class="timeline-item"
          >
            <!-- Timeline Icon / Bullet -->
            <div
              class="timeline-bullet"
              :style="{
                background: getBulletBg(item.estadoNuevo),
                borderColor: getBulletBorder(item.estadoNuevo),
              }"
            >
              <i :class="getStateIcon(item.estadoNuevo)"></i>
            </div>

            <!-- Timeline Content Card -->
            <div class="timeline-card">
              <div class="timeline-header">
                <div class="flex items-center gap-2 flex-wrap">
                  <!-- Badges Anterior -> Nuevo -->
                  <span
                    v-if="item.estadoAnterior !== null && item.estadoAnterior !== undefined"
                    class="badge"
                    :class="getEstadoInfo(item.estadoAnterior).badge"
                    style="font-size: 10px"
                  >
                    {{ item.descripcionEstadoAnterior || getEstadoInfo(item.estadoAnterior).label }}
                  </span>
                  <span
                    v-else
                    class="badge badge-gray text-[10px]"
                  >
                    Inicio
                  </span>

                  <i class="ti ti-arrow-narrow-right text-slate-400 text-sm"></i>

                  <span
                    class="badge"
                    :class="getEstadoInfo(item.estadoNuevo).badge"
                    style="font-size: 10px"
                  >
                    {{ item.descripcionEstadoNuevo || getEstadoInfo(item.estadoNuevo).label }}
                  </span>
                </div>

                <div class="text-[11px] text-slate-400 flex items-center gap-2">
                  <span v-if="item.usuario" class="font-medium text-slate-600 flex items-center gap-1">
                    <i class="ti ti-user text-xs"></i>
                    {{ item.usuario }}
                  </span>
                  <span>·</span>
                  <span>{{ formatDateTime(item.fechaCambio) }}</span>
                </div>
              </div>

              <!-- Motivo -->
              <div
                v-if="item.motivo"
                class="timeline-motivo"
              >
                {{ item.motivo }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: TRAZABILIDAD DE ÁRBITROS (TABLA HISTÓRICA) -->
      <div v-show="activeTab === 'arbitros'">
        <div
          v-if="arbitrosList.length === 0"
          style="
            background: var(--color-background-secondary);
            border: 1px dashed var(--color-border-primary);
            border-radius: 8px;
            padding: 2.5rem 1rem;
            text-align: center;
            color: var(--color-text-secondary);
            font-size: 13px;
          "
        >
          <i class="ti ti-users-minus text-2xl mb-1 block opacity-50"></i>
          No hay registro histórico de árbitros para esta designación.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table-trazabilidad">
            <thead>
              <tr>
                <th>Árbitro</th>
                <th>Categoría</th>
                <th>Período Asignación</th>
                <th>Estado</th>
                <th>¿Participó?</th>
                <th>Partidos</th>
                <th>Motivo / Trazabilidad</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in arbitrosList"
                :key="item.idHistorialArbitro || idx"
                :class="{ 'row-inactivo': item.activo === false }"
              >
                <!-- Árbitro -->
                <td>
                  <div class="flex items-center gap-2">
                    <div
                      class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white shrink-0"
                      :style="{
                        background: item.activo !== false ? '#10b981' : '#94a3b8',
                      }"
                    >
                      {{
                        getInitials(
                          item.arbitro?.nombre,
                          item.arbitro?.apellido,
                        )
                      }}
                    </div>
                    <span class="font-bold text-slate-800">
                      {{ item.arbitro?.nombre }} {{ item.arbitro?.apellido }}
                    </span>
                  </div>
                </td>

                <!-- Categoría -->
                <td>
                  <span class="badge badge-gray text-[10px]">
                    {{ item.arbitro?.categoria || "INICIAL" }}
                  </span>
                </td>

                <!-- Período -->
                <td>
                  <div class="text-[11px] text-slate-600">
                    <div>
                      <span class="text-slate-400">Desde:</span>
                      {{ formatDateTime(item.fechaAsignacion) }}
                    </div>
                    <div v-if="item.fechaDesasignacion">
                      <span class="text-red-400">Hasta:</span>
                      {{ formatDateTime(item.fechaDesasignacion) }}
                    </div>
                  </div>
                </td>

                <!-- Estado en Cuadrilla -->
                <td>
                  <span
                    v-if="item.activo !== false"
                    class="badge badge-green text-[10px]"
                  >
                    Activo
                  </span>
                  <span
                    v-else
                    class="badge badge-gray text-[10px]"
                  >
                    Baja
                  </span>
                </td>

                <!-- ¿Participó? -->
                <td>
                  <span
                    v-if="item.participo === true"
                    class="badge badge-green text-[10px] font-bold"
                  >
                    ✓ Sí
                  </span>
                  <span
                    v-else-if="item.participo === false"
                    class="badge badge-red text-[10px] font-bold"
                  >
                    ✗ No
                  </span>
                  <span
                    v-else
                    class="badge badge-gray text-[10px]"
                  >
                    ⏳ Pendiente
                  </span>
                </td>

                <!-- Partidos -->
                <td class="text-center font-semibold text-slate-700">
                  {{ item.partidosDirigidos !== undefined ? item.partidosDirigidos : "-" }}
                </td>

                <!-- Motivo -->
                <td>
                  <div class="text-[11px] text-slate-600 max-w-xs break-words">
                    {{ item.motivo || "-" }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div
      class="modal-footer"
      style="
        display: flex;
        justify-content: flex-end;
        border-top: 1px solid var(--color-border-tertiary);
        padding-top: 1rem;
        margin-top: 1.5rem;
      "
    >
      <button class="btn" @click="closeModal">
        Cerrar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import {
  state,
  closeModal,
  getCancha,
  getEstadoDesignacionInfo,
} from "../store";
import {
  getHistorialEstados,
  getHistorialArbitros,
} from "../services/designacionService";

const activeTab = ref("estados");
const loading = ref(true);
const errorMessage = ref("");
const estadosList = ref([]);
const arbitrosList = ref([]);

const designacionId = computed(() => state.modal?.id);

const designacion = computed(() => {
  const id = designacionId.value;
  if (!id) return null;
  const list = [
    ...state.designacionesIncompletas,
    ...state.designaciones,
    ...state.designacionesFinalizadas,
    ...state.designacionesAConfirmar,
    ...(state.designacionesAceptadas || []),
    ...(state.designacionesSuspendidas || []),
  ];
  return (
    list.find((d) => (d.idDesignacion || d.id) === id) ||
    state.modal?.data ||
    null
  );
});

const canchaName = computed(() => {
  const d = designacion.value;
  if (!d) return "Cancha";
  return (
    d.cancha?.nombreCancha ||
    getCancha(d.idCancha || d.canchaId)?.nombre ||
    "Cancha Desconocida"
  );
});

const loadData = async () => {
  if (!designacionId.value) return;
  loading.value = true;
  errorMessage.value = "";
  try {
    const [estadosRes, arbitrosRes] = await Promise.allSettled([
      getHistorialEstados(designacionId.value),
      getHistorialArbitros(designacionId.value),
    ]);

    if (estadosRes.status === "fulfilled") {
      const data = estadosRes.value;
      estadosList.value = Array.isArray(data) ? data : data?.data || [];
    } else {
      console.warn("Error cargando historial de estados:", estadosRes.reason);
    }

    if (arbitrosRes.status === "fulfilled") {
      const data = arbitrosRes.value;
      arbitrosList.value = Array.isArray(data) ? data : data?.data || [];
    } else {
      console.warn("Error cargando historial de árbitros:", arbitrosRes.reason);
    }
  } catch (err) {
    console.error("Error al cargar historial y trazabilidad:", err);
    errorMessage.value = "No se pudo cargar el historial de la designación.";
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});

const getEstadoInfo = (estado) => {
  return getEstadoDesignacionInfo(estado);
};

const getBulletBg = (estado) => {
  const info = getEstadoDesignacionInfo(estado);
  return info.bg || "#f1f5f9";
};

const getBulletBorder = (estado) => {
  const info = getEstadoDesignacionInfo(estado);
  return info.color || "#64748b";
};

const getStateIcon = (estado) => {
  switch (Number(estado)) {
    case 0:
      return "ti ti-clock";
    case 1:
      return "ti ti-check";
    case 2:
      return "ti ti-flag";
    case 3:
      return "ti ti-ban";
    case 4:
      return "ti ti-player-pause";
    case 5:
      return "ti ti-calendar-time";
    default:
      return "ti ti-circle";
  }
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "-";
  try {
    const s = String(dateStr).trim().replace(" ", "T");
    const d = new Date(s);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const mon = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${mon}/${yyyy} ${hh}:${mm} hs`;
  } catch {
    return dateStr;
  }
};

const getInitials = (nombre, apellido) => {
  const n = (nombre || "").charAt(0).toUpperCase();
  const a = (apellido || "").charAt(0).toUpperCase();
  return `${n}${a}` || "Á";
};
</script>

<style scoped>
.timeline-container {
  position: relative;
  margin-left: 1.25rem;
  padding-left: 1.25rem;
  border-left: 2px solid var(--color-border-tertiary);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.timeline-item {
  position: relative;
}

.timeline-bullet {
  position: absolute;
  left: -2.05rem;
  top: 0.25rem;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}

.timeline-card {
  background: var(--color-background-primary);
  border: 1px solid var(--color-border-tertiary);
  border-radius: 8px;
  padding: 10px 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.timeline-motivo {
  font-size: 12px;
  color: var(--color-text-secondary);
  background: var(--color-background-secondary);
  padding: 6px 10px;
  border-radius: 6px;
  line-height: 1.4;
  margin-top: 4px;
}

.table-trazabilidad {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.table-trazabilidad th {
  background: var(--color-background-secondary);
  padding: 8px 10px;
  text-align: left;
  font-weight: 600;
  color: var(--color-text-secondary);
  border-bottom: 1px solid var(--color-border-tertiary);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.table-trazabilidad td {
  padding: 10px;
  border-bottom: 1px solid var(--color-border-tertiary);
  vertical-align: middle;
}

.row-inactivo {
  background: rgba(248, 250, 252, 0.6);
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>

