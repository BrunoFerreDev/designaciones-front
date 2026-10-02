<template>
  <div>
    <div class="topbar">
      <div>
        <div class="topbar-title">Resumen general</div>
        <div class="topbar-sub">Vista rápida del sistema de designaciones</div>
      </div>
    </div>
    <div class="content">
      <!-- Tarjetas de Estadísticas Principales -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-num stat-green">{{ state.canchas.length }}</div>
          <div class="stat-label">Canchas registradas</div>
        </div>
        <div class="stat-card">
          <div class="stat-num text-purple-600">
            {{ totalDesignacionesCount }}
          </div>
          <div class="stat-label">Designaciones totales</div>
        </div>
        <div class="stat-card">
          <div class="stat-num stat-blue">{{ totalPartidos }}</div>
          <div class="stat-label">Partidos totales</div>
        </div>
        <div class="stat-card">
          <div class="stat-num stat-amber">{{ arbDisp }}</div>
          <div class="stat-label">Árbitros disponibles</div>
        </div>
      </div>

      <!-- Listado de Canchas (Estado por Cancha) -->
      <div class="section-header" style="margin-bottom: 0.75rem">
        <span class="section-title">Listado de Canchas</span>
      </div>
      <div class="grid-3" style="margin-bottom: 1.5rem">
        <div
          v-for="c in state.canchas"
          :key="c.id || c.idCancha"
          class="cancha-card"
        >
          <div class="cancha-icon">🏟️</div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 6px">
            {{ c.nombre }}
          </div>
          <div style="font-size: 11px; color: var(--color-text-secondary)">
            {{ c.ciudad || "Sin ubicación" }}
          </div>

          <div
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin-top: 10px;
            "
          >
            <span style="font-size: 12px; color: var(--color-text-secondary)">
              {{ c.categoria || "Categoría N/A" }}
            </span>
            <span :class="['badge', calcStatus(c.partidos || 0).cls]">
              {{ calcStatus(c.partidos || 0).label }}
            </span>
          </div>

          <!-- Estado de Designación en la Cancha -->
          <div
            :style="{
              marginTop: '10px',
              fontSize: '11px',
              padding: '6px 8px',
              borderRadius: '4px',
              background: isOk(c) ? '#e1f5ee' : '#fff3e0',
              color: isOk(c) ? '#0F6E56' : '#b25e00',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }"
          >
            <i
              :class="['ti', isOk(c) ? 'ti-check' : 'ti-alert-triangle']"
              style="font-size: 12px"
            ></i>
            <span>
              {{
                isOk(c)
                  ? `${getArbCount(c)} árbitros designados`
                  : `Mín. req: ${minArbitros(c.partidos || 0)} (${getArbCount(c)} asignados)`
              }}
            </span>
          </div>
        </div>
      </div>

      <!-- Últimas Designaciones -->
      <div class="flex items-center justify-between gap-4 mb-3.5 mt-8">
        <div class="flex items-center gap-2.5">
          <div
            class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-base border border-emerald-100 shadow-2xs"
          >
            <i class="ti ti-clipboard-list"></i>
          </div>
          <div>
            <div
              class="font-bold text-slate-800 text-sm md:text-base leading-tight"
            >
              Últimas designaciones
            </div>
            <div class="text-xs text-slate-500 font-normal mt-0.5">
              Jornadas arbitrales recientes cargadas en el sistema
            </div>
          </div>
        </div>

        <router-link
          to="/designaciones"
          class="btn flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs rounded-lg transition-all"
          style="padding: 6px 12px"
        >
          <span>Ver todas</span>
          <i class="ti ti-arrow-right text-xs text-slate-400"></i>
        </router-link>
      </div>

      <div
        v-if="ultimasLista.length === 0"
        class="bg-white rounded-xl border border-slate-200/80 p-8 text-center text-slate-500 text-sm shadow-xs"
      >
        <div
          class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3 text-xl"
        >
          <i class="ti ti-calendar-off"></i>
        </div>
        No hay designaciones registradas actualmente.
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr
                class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider"
              >
                <th class="py-3 px-5">Cancha</th>
                <th class="py-3 px-5">Fecha y Hora</th>
                <th class="py-3 px-5">Estado</th>
                <th class="py-3 px-5 text-center">Partidos</th>
                <th class="py-3 px-5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="d in ultimasLista"
                :key="d.idDesignacion || d.id"
                class="hover:bg-slate-50/80 transition-colors group"
              >
                <!-- Cancha -->
                <td class="py-4 px-5">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-base shrink-0 border border-emerald-100/70 shadow-2xs group-hover:scale-105 transition-transform"
                    >
                      🏟️
                    </div>
                    <div class="min-w-0">
                      <div
                        class="font-semibold text-slate-800 text-[13px] truncate leading-tight group-hover:text-emerald-800 transition-colors"
                      >
                        {{
                          d.cancha?.nombre ||
                          d.cancha?.nombreCancha ||
                          getCancha(d.idCancha || d.canchaId)?.nombre ||
                          "Cancha"
                        }}
                      </div>
                      <div
                        class="text-[11px] text-slate-500 font-normal flex items-center gap-1.5 mt-0.5"
                      >
                        <span
                          v-if="
                            d.cancha?.ciudad ||
                            getCancha(d.idCancha || d.canchaId)?.ciudad
                          "
                          class="inline-flex items-center gap-0.5"
                        >
                          <i
                            class="ti ti-map-pin text-[11px] text-slate-400"
                          ></i>
                          {{
                            d.cancha?.ciudad ||
                            getCancha(d.idCancha || d.canchaId)?.ciudad
                          }}
                        </span>
                        <span
                          v-if="
                            d.cancha?.categoria ||
                            getCancha(d.idCancha || d.canchaId)?.categoria
                          "
                          class="inline-flex items-center"
                        >
                          ·
                          {{
                            d.cancha?.categoria ||
                            getCancha(d.idCancha || d.canchaId)?.categoria
                          }}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Fecha -->
                <td class="py-4 px-5 whitespace-nowrap">
                  <div class="flex items-center gap-2.5">
                    <div
                      class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0"
                    >
                      <i class="ti ti-calendar text-sm"></i>
                    </div>
                    <div>
                      <div
                        class="text-[13px] font-medium text-slate-700 leading-tight"
                      >
                        {{ formatFecha(d.fecha) }}
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Estado -->
                <td class="py-4 px-5 whitespace-nowrap">
                  <span
                    :class="[
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
                      getStatusBadge(d.estadoDesignacion || 0).cls,
                    ]"
                  >
                    <i
                      :class="[
                        'ti',
                        getStatusBadge(d.estadoDesignacion || 0).icon,
                        'text-xs',
                      ]"
                    ></i>
                    <span>{{
                      getStatusBadge(d.estadoDesignacion || 0).label
                    }}</span>
                  </span>
                </td>

                <!-- Partidos -->
                <td class="py-4 px-5 whitespace-nowrap text-center">
                  <span
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 text-slate-700 text-xs font-bold border border-slate-200/70"
                  >
                    <span>⚽</span>
                    <span>{{ d.cantidadPartidos || 0 }}</span>
                    <span class="font-medium text-[11px] text-slate-500">{{
                      d.cantidadPartidos === 1 ? "partido" : "partidos"
                    }}</span>
                  </span>
                </td>

                <!-- Acción -->
                <td class="py-4 px-5 whitespace-nowrap text-center">
                  <button
                    class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-700 bg-white hover:bg-emerald-50/80 border border-slate-200 hover:border-emerald-300/80 shadow-2xs transition-all cursor-pointer group/btn"
                    @click="
                      openModal('viewDesignacion', d.idDesignacion || d.id, d)
                    "
                    title="Ver detalle completo de la designación"
                  >
                    <i
                      class="ti ti-eye text-slate-400 group-hover/btn:text-emerald-600 text-sm transition-colors"
                    ></i>
                    <span>Detalle</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import {
  state,
  openModal,
  disponiblesCount,
  calcStatus,
  minArbitros,
  getCancha,
  formatFecha,
} from "../store";
import designacionService from "../services/designacionService";

const ultimasFromApi = ref([]);

const getStatusBadge = (estado) => {
  const est = Number(estado);
  switch (est) {
    case 0:
      return {
        label: "Incompleta",
        cls: "bg-amber-50 text-amber-700 border-amber-200/80",
        icon: "ti-clock",
      };
    case 1:
      return {
        label: "Completa",
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
        icon: "ti-check",
      };
    case 2:
      return {
        label: "Finalizada",
        cls: "bg-blue-50 text-blue-700 border-blue-200/80",
        icon: "ti-circle-check",
      };
    case 3:
    case 4:
      return {
        label: "Cancelada",
        cls: "bg-rose-50 text-rose-700 border-rose-200/80",
        icon: "ti-ban",
      };
    default:
      return {
        label: "Sin estado",
        cls: "bg-slate-50 text-slate-600 border-slate-200",
        icon: "ti-help",
      };
  }
};

const totalDesignacionesCount = computed(() => {
  return (
    state.designaciones.length +
    state.designacionesIncompletas.length +
    state.designacionesFinalizadas.length +
    (state.designacionesAceptadas?.length || 0)
  );
});

const totalPartidos = computed(() => {
  const allDes = [
    ...state.designaciones,
    ...state.designacionesIncompletas,
    ...state.designacionesFinalizadas,
    ...(state.designacionesAceptadas || []),
  ];
  if (allDes.length > 0) {
    return allDes.reduce((sum, d) => sum + (d.cantidadPartidos || 0), 0);
  }
  return state.canchas.reduce((s, c) => s + (c.partidos || 0), 0);
});

const arbDisp = disponiblesCount;

const ultimasLista = computed(() => {
  if (ultimasFromApi.value.length > 0) {
    return ultimasFromApi.value;
  }
  return [
    ...state.designaciones,
    ...state.designacionesIncompletas,
    ...state.designacionesFinalizadas,
  ].slice(0, 10);
});

const getArbCount = (c) => {
  const des =
    state.designaciones.find(
      (d) => (d.cancha?.idCancha || d.idCancha || d.canchaId) === c.id,
    ) ||
    state.designacionesIncompletas.find(
      (d) => (d.cancha?.idCancha || d.idCancha || d.canchaId) === c.id,
    );
  return des ? (des.arbitrosDesignados || des.arbitros || []).length : 0;
};

const isOk = (c) => {
  const des =
    state.designaciones.find(
      (d) => (d.cancha?.idCancha || d.idCancha || d.canchaId) === c.id,
    ) ||
    state.designacionesIncompletas.find(
      (d) => (d.cancha?.idCancha || d.idCancha || d.canchaId) === c.id,
    );
  if (!des) return false;
  return (
    (des.arbitrosDesignados || des.arbitros || []).length >=
    minArbitros(des.cantidadPartidos || c.partidos || 0)
  );
};

onMounted(async () => {
  try {
    const data = await designacionService.getUltimasDesignaciones();
    if (Array.isArray(data) && data.length > 0) {
      ultimasFromApi.value = data;
    }
  } catch (e) {
    console.warn("Could not load ultimas designaciones from API", e);
  }
});
</script>

<style scoped>
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid var(--color-border-tertiary);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-num {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
}

.stat-green {
  color: #059669;
}

.stat-blue {
  color: #2563eb;
}

.stat-amber {
  color: #d97706;
}

.stat-label {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.cancha-card {
  background: white;
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--color-border-tertiary);
  display: flex;
  flex-direction: column;
}

.cancha-icon {
  font-size: 20px;
}
</style>
