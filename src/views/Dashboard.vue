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
          v-for="item in canchasEnriquecidas"
          :key="item.key"
          class="cancha-card"
        >
          <div class="cancha-icon">🏟️</div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 6px">
            {{ item.cancha.nombre }}
          </div>
          <div style="font-size: 11px; color: var(--color-text-secondary)">
            {{ item.cancha.ciudad || "Sin ubicación" }}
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
              {{ item.cancha.categoria || "Categoría N/A" }}
            </span>
            <span :class="['badge', item.status.cls]">
              {{ item.status.label }}
            </span>
          </div>

          <!-- Estado de Designación en la Cancha -->
          <div
            :style="{
              marginTop: '10px',
              fontSize: '11px',
              padding: '6px 8px',
              borderRadius: '4px',
              background: item.ok ? '#e1f5ee' : '#fff3e0',
              color: item.ok ? '#0F6E56' : '#b25e00',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }"
          >
            <i
              :class="['ti', item.ok ? 'ti-check' : 'ti-alert-triangle']"
              style="font-size: 12px"
            ></i>
            <span>
              {{
                item.ok
                  ? `${item.arbCount} árbitros designados`
                  : `Mín. req: ${item.minReq} (${item.arbCount} asignados)`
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
                v-for="row in ultimasEnriquecidas"
                :key="row.id"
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
                        {{ row.canchaNombre }}
                      </div>
                      <div
                        class="text-[11px] text-slate-500 font-normal flex items-center gap-1.5 mt-0.5"
                      >
                        <span
                          v-if="row.canchaCiudad"
                          class="inline-flex items-center gap-0.5"
                        >
                          <i
                            class="ti ti-map-pin text-[11px] text-slate-400"
                          ></i>
                          {{ row.canchaCiudad }}
                        </span>
                        <span
                          v-if="row.canchaCategoria"
                          class="inline-flex items-center"
                        >
                          ·
                          {{ row.canchaCategoria }}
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
                        {{ row.fechaFormateada }}
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Estado -->
                <td class="py-4 px-5 whitespace-nowrap">
                  <span
                    :class="[
                      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
                      row.statusBadge.cls,
                    ]"
                  >
                    <i
                      :class="[
                        'ti',
                        row.statusBadge.icon,
                        'text-xs',
                      ]"
                    ></i>
                    <span>{{ row.statusBadge.label }}</span>
                  </span>
                </td>

                <!-- Partidos -->
                <td class="py-4 px-5 whitespace-nowrap text-center">
                  <span
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 text-slate-700 text-xs font-bold border border-slate-200/70"
                  >
                    <span>⚽</span>
                    <span>{{ row.d.cantidadPartidos || 0 }}</span>
                    <span class="font-medium text-[11px] text-slate-500">{{
                      row.d.cantidadPartidos === 1 ? "partido" : "partidos"
                    }}</span>
                  </span>
                </td>

                <!-- Acción -->
                <td class="py-4 px-5 whitespace-nowrap text-center">
                  <button
                    class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-700 bg-white hover:bg-emerald-50/80 border border-slate-200 hover:border-emerald-300/80 shadow-2xs transition-all cursor-pointer group/btn"
                    @click="openModal('viewDesignacion', row.id, row.d)"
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

const designacionPorCanchaMap = computed(() => {
  const map = new Map();
  for (const d of state.designacionesIncompletas) {
    const cid = d.cancha?.idCancha || d.idCancha || d.canchaId;
    if (cid !== undefined && cid !== null && !map.has(String(cid))) {
      map.set(String(cid), d);
    }
  }
  for (const d of state.designaciones) {
    const cid = d.cancha?.idCancha || d.idCancha || d.canchaId;
    if (cid !== undefined && cid !== null) {
      map.set(String(cid), d);
    }
  }
  return map;
});

const canchasEnriquecidas = computed(() =>
  state.canchas.map((c) => {
    const cid = c.id || c.idCancha;
    const des = designacionPorCanchaMap.value.get(String(cid));
    const arbCount = des
      ? (des.arbitrosDesignados || des.arbitros || []).length
      : 0;
    const minReq = minArbitros(des?.cantidadPartidos || c.partidos || 0);
    return {
      key: cid,
      cancha: c,
      status: calcStatus(c.partidos || 0),
      arbCount,
      minReq: minArbitros(c.partidos || 0),
      ok: Boolean(des && arbCount >= minReq),
    };
  }),
);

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

const ultimasEnriquecidas = computed(() =>
  ultimasLista.value.map((d) => {
    const canchaFallback = getCancha(d.idCancha || d.canchaId);
    return {
      id: d.idDesignacion || d.id,
      d,
      canchaNombre:
        d.cancha?.nombre ||
        d.cancha?.nombreCancha ||
        canchaFallback?.nombre ||
        "Cancha",
      canchaCiudad: d.cancha?.ciudad || canchaFallback?.ciudad || "",
      canchaCategoria: d.cancha?.categoria || canchaFallback?.categoria || "",
      fechaFormateada: formatFecha(d.fecha),
      statusBadge: getStatusBadge(d.estadoDesignacion || 0),
    };
  }),
);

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
