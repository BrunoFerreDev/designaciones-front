<template>
  <div
    class="card border border-slate-100 shadow-sm p-6 flex flex-col justify-between"
  >
    <div>
      <!-- Cabecera -->
      <div
        class="card-header border-b border-slate-100 pb-3.5 mb-4 flex justify-between items-center flex-wrap gap-2"
      >
        <div>
          <h4
            class="card-title text-sm font-bold text-slate-800 flex items-center gap-2"
          >
            <i class="ti ti-map-pin text-emerald-600"></i>
            Canchas y Predios
          </h4>
          <div class="card-sub text-xs text-slate-400 mt-0.5">
            Métricas de partidos y designaciones por cancha
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-gray text-[10px]">
            {{ totalElementos }} {{ totalElementos === 1 ? "cancha" : "canchas" }}
          </span>
        </div>
      </div>

      <!-- Filtros específicos para Canchas (SortBy y Estado) -->
      <div class="flex flex-wrap items-center gap-2 mb-4 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100">
        <!-- Ordenar por -->
        <div class="flex items-center gap-1.5">
          <label class="text-slate-500 font-medium shrink-0">Ordenar:</label>
          <select
            :value="sortBy"
            @change="$emit('update:sortBy', $event.target.value)"
            class="form-input text-xs py-1 px-2 h-7 rounded border border-slate-200 bg-white"
          >
            <option value="partidos">Más partidos</option>
            <option value="designaciones">Más designaciones</option>
            <option value="cancha">Nombre Cancha</option>
            <option value="fecha">Última fecha</option>
          </select>
        </div>

        <!-- Filtrar por Estado -->
        <div class="flex items-center gap-1.5 ml-auto">
          <label class="text-slate-500 font-medium shrink-0">Estado:</label>
          <select
            :value="estadoFiltro"
            @change="$emit('update:estadoFiltro', $event.target.value)"
            class="form-input text-xs py-1 px-2 h-7 rounded border border-slate-200 bg-white"
          >
            <option value="">Todos</option>
            <option value="0">Pendiente</option>
            <option value="1">Aceptada / Completa</option>
            <option value="2">Finalizada</option>
            <option value="3">Cancelada</option>
            <option value="4">Suspendida en juego</option>
            <option value="5">Por reprogramar</option>
          </select>
        </div>
      </div>

      <!-- Listado de Canchas -->
      <div v-if="cargando" class="py-12 text-center text-xs text-slate-400">
        <i class="ti ti-loader-2 animate-spin text-lg mb-1 block mx-auto text-emerald-600"></i>
        Cargando estadísticas de canchas...
      </div>

      <div v-else class="flex flex-col gap-4 py-1">
        <div
          v-for="c in canchasList"
          :key="c.idCancha || c.nombreCancha"
          class="p-3 rounded-lg border border-slate-100 hover:border-slate-200 bg-white transition-all shadow-2xs"
        >
          <!-- Fila Superior: Nombre y Totales -->
          <div
            class="flex justify-between items-start text-xs font-semibold text-slate-700 mb-2 gap-2"
          >
            <div class="truncate max-w-[60%]">
              <span class="truncate block text-slate-800 text-[13px] font-bold" :title="c.nombreCancha">
                🏟️ {{ c.nombreCancha }}
              </span>
              <span
                v-if="c.detalleDesignacion"
                class="text-[11px] text-slate-400 font-normal truncate block mt-0.5"
                :title="c.detalleDesignacion"
              >
                {{ c.detalleDesignacion }}
              </span>
            </div>

            <div class="text-right shrink-0">
              <span class="text-emerald-700 font-bold text-xs block">
                {{ c.totalDesignaciones || 0 }} desig.
                <span
                  v-if="c.totalDesignacionesFinalizadas > 0"
                  class="text-slate-400 font-normal text-[11px]"
                >
                  ({{ c.totalDesignacionesFinalizadas }} fin.)
                </span>
              </span>
              <span
                v-if="c.totalPartidos > 0"
                class="text-[11px] font-medium text-slate-500 block mt-0.5"
              >
                ⚽ {{ c.totalPartidos }} {{ c.totalPartidos === 1 ? 'partido' : 'partidos' }}
              </span>
            </div>
          </div>

          <!-- Barra de Progreso -->
          <div
            class="progress-bar rounded-full"
            style="height: 6px; margin: 6px 0; background-color: #f1f5f9; border-radius: 9999px"
          >
            <div
              class="progress-fill bg-emerald-500 rounded-full transition-all duration-300"
              :style="{
                width:
                  getPorcentaje(c.totalDesignaciones, maxDesignaciones) + '%',
                borderRadius: '9999px',
              }"
            ></div>
          </div>

          <!-- Detalles adicionales: Fechas y Categorías -->
          <div class="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
            <!-- Categorías dirigidas en la cancha -->
            <div v-if="c.partidosPorCategoriaArbitro && Object.keys(c.partidosPorCategoriaArbitro).length > 0" class="flex items-center gap-1 flex-wrap">
              <span class="font-medium text-slate-500">Roles:</span>
              <span
                v-for="(cantidad, cat) in c.partidosPorCategoriaArbitro"
                :key="cat"
                class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold"
              >
                {{ cat }}: {{ cantidad }}
              </span>
            </div>

            <!-- Última fecha -->
            <div v-if="c.ultimaFechaDesignacion" class="ml-auto text-slate-400">
              <i class="ti ti-calendar text-[11px] mr-0.5"></i>
              Última: {{ formatFechaCorta(c.ultimaFechaDesignacion) }}
            </div>
          </div>
        </div>

        <div
          v-if="canchasList.length === 0"
          class="text-xs text-slate-400 text-center py-10"
        >
          Sin designaciones en canchas para los filtros seleccionados.
        </div>
      </div>
    </div>

    <!-- Paginación de Canchas -->
    <div
      v-if="totalPages > 1"
      class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs"
    >
      <span class="text-slate-400">
        Pág. {{ currentPage + 1 }} de {{ totalPages }}
      </span>

      <div class="flex items-center gap-1">
        <button
          type="button"
          class="btn flex items-center justify-center p-1 w-7 h-7 rounded border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
          :disabled="currentPage <= 0 || cargando"
          @click="$emit('change-page', currentPage - 1)"
          title="Página anterior"
        >
          <i class="ti ti-chevron-left"></i>
        </button>

        <button
          type="button"
          class="btn flex items-center justify-center p-1 w-7 h-7 rounded border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50"
          :disabled="currentPage >= totalPages - 1 || cargando"
          @click="$emit('change-page', currentPage + 1)"
          title="Página siguiente"
        >
          <i class="ti ti-chevron-right"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { getPorcentaje } from "../../composables/useArbitroStatsFormatters";

const props = defineProps({
  estadisticasCanchas: {
    type: [Object, Array],
    default: () => [],
  },
  totalDesignaciones: {
    type: Number,
    default: 0,
  },
  cargando: {
    type: Boolean,
    default: false,
  },
  sortBy: {
    type: String,
    default: "partidos",
  },
  estadoFiltro: {
    type: [String, Number],
    default: "",
  },
});

defineEmits(["change-page", "update:sortBy", "update:estadoFiltro"]);

// Lista de canchas desde Page (Spring Data) o Array directo
const canchasList = computed(() => {
  if (!props.estadisticasCanchas) return [];
  if (Array.isArray(props.estadisticasCanchas)) {
    return props.estadisticasCanchas;
  }
  return props.estadisticasCanchas.content || [];
});

// Número de página actual (0-indexed)
const currentPage = computed(() => {
  if (
    props.estadisticasCanchas &&
    typeof props.estadisticasCanchas === "object" &&
    !Array.isArray(props.estadisticasCanchas)
  ) {
    return (
      props.estadisticasCanchas.number ??
      props.estadisticasCanchas.pageable?.pageNumber ??
      0
    );
  }
  return 0;
});

// Total de páginas
const totalPages = computed(() => {
  if (
    props.estadisticasCanchas &&
    typeof props.estadisticasCanchas === "object" &&
    !Array.isArray(props.estadisticasCanchas)
  ) {
    return props.estadisticasCanchas.totalPages || 1;
  }
  return 1;
});

// Total de elementos
const totalElementos = computed(() => {
  if (
    props.estadisticasCanchas &&
    typeof props.estadisticasCanchas === "object" &&
    !Array.isArray(props.estadisticasCanchas)
  ) {
    return props.estadisticasCanchas.totalElements ?? canchasList.value.length;
  }
  return canchasList.value.length;
});

// Máximo de designaciones para el cálculo relativo de la barra de progreso
const maxDesignaciones = computed(() => {
  if (props.totalDesignaciones > 0) return props.totalDesignaciones;
  const max = Math.max(...canchasList.value.map((c) => c.totalDesignaciones || 0), 1);
  return max;
});

const formatFechaCorta = (fechaStr) => {
  if (!fechaStr) return "";
  try {
    const datePart = fechaStr.includes("T") ? fechaStr.split("T")[0] : fechaStr;
    const [y, m, d] = datePart.split("-");
    if (y && m && d) return `${d}/${m}/${y}`;
  } catch {}
  return fechaStr;
};
</script>
