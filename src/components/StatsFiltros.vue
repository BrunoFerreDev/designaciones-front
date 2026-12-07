<template>
  <div
    class="card border border-slate-100 shadow-sm animate-fade-in"
    style="padding: 20px 24px"
  >
    <!-- Selector de Tipo de Filtro -->
    <div class="flex gap-2 mb-4 border-b border-slate-100 pb-3 flex-wrap">
      <button
        type="button"
        class="role-btn"
        :class="{ selected: tipoFiltro === 'rango' }"
        @click="tipoFiltro = 'rango'"
      >
        <i class="ti ti-calendar-event" style="margin-right: 4px"></i> Rango
        Libre
      </button>
      <button
        type="button"
        class="role-btn"
        :class="{ selected: tipoFiltro === 'mes' }"
        @click="tipoFiltro = 'mes'"
      >
        <i class="ti ti-calendar-stats" style="margin-right: 4px"></i> Por Mes
      </button>
      <button
        type="button"
        class="role-btn"
        :class="{ selected: tipoFiltro === 'intervalo' }"
        @click="tipoFiltro = 'intervalo'"
      >
        <i class="ti ti-calendar-time" style="margin-right: 4px"></i> Intervalo
        de Meses
      </button>
      <button
        type="button"
        class="role-btn"
        :class="{ selected: tipoFiltro === 'anio' }"
        @click="tipoFiltro = 'anio'"
      >
        <i class="ti ti-calendar" style="margin-right: 4px"></i> Por Año
      </button>
    </div>

    <!-- Inputs según el tipo de filtro -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div class="flex-1">
        <!-- RANGO LIBRE -->
        <div
          v-if="tipoFiltro === 'rango'"
          class="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in"
        >
          <div class="form-group" style="margin-bottom: 0">
            <label
              class="form-label"
              style="font-weight: 500; margin-bottom: 6px"
              >Fecha de Inicio</label
            >
            <input
              type="date"
              v-model="localFechaInicio"
              class="form-input"
              style="height: 38px"
            />
          </div>
          <div class="form-group" style="margin-bottom: 0">
            <label
              class="form-label"
              style="font-weight: 500; margin-bottom: 6px"
              >Fecha de Fin</label
            >
            <input
              type="date"
              v-model="localFechaFin"
              class="form-input"
              style="height: 38px"
            />
          </div>
        </div>

        <!-- POR MES -->
        <div
          v-else-if="tipoFiltro === 'mes'"
          class="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in"
        >
          <div class="form-group" style="margin-bottom: 0">
            <label
              class="form-label"
              style="font-weight: 500; margin-bottom: 6px"
              >Seleccionar Mes</label
            >
            <select
              v-model="mesSeleccionado"
              class="form-input"
              style="height: 38px"
            >
              <option v-for="m in MESES" :key="m.val" :value="m.val">
                {{ m.label }}
              </option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom: 0">
            <label
              class="form-label"
              style="font-weight: 500; margin-bottom: 6px"
              >Seleccionar Año</label
            >
            <select
              v-model="anioSeleccionado"
              class="form-input"
              style="height: 38px"
            >
              <option v-for="y in ANIOS" :key="y" :value="y">{{ y }}</option>
            </select>
          </div>
        </div>

        <!-- INTERVALO DE MESES -->
        <div
          v-else-if="tipoFiltro === 'intervalo'"
          class="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in"
        >
          <!-- Desde -->
          <div class="grid grid-cols-2 gap-2">
            <div class="form-group" style="margin-bottom: 0">
              <label
                class="form-label"
                style="font-weight: 500; margin-bottom: 6px"
                >Desde (Mes)</label
              >
              <select
                v-model="mesInicio"
                class="form-input"
                style="height: 38px"
              >
                <option v-for="m in MESES" :key="m.val" :value="m.val">
                  {{ m.label }}
                </option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0">
              <label
                class="form-label"
                style="font-weight: 500; margin-bottom: 6px"
                >Desde (Año)</label
              >
              <select
                v-model="anioInicio"
                class="form-input"
                style="height: 38px"
              >
                <option v-for="y in ANIOS" :key="y" :value="y">{{ y }}</option>
              </select>
            </div>
          </div>
          <!-- Hasta -->
          <div class="grid grid-cols-2 gap-2">
            <div class="form-group" style="margin-bottom: 0">
              <label
                class="form-label"
                style="font-weight: 500; margin-bottom: 6px"
                >Hasta (Mes)</label
              >
              <select v-model="mesFin" class="form-input" style="height: 38px">
                <option v-for="m in MESES" :key="m.val" :value="m.val">
                  {{ m.label }}
                </option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom: 0">
              <label
                class="form-label"
                style="font-weight: 500; margin-bottom: 6px"
                >Hasta (Año)</label
              >
              <select v-model="anioFin" class="form-input" style="height: 38px">
                <option v-for="y in ANIOS" :key="y" :value="y">{{ y }}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- POR AÑO -->
        <div
          v-else-if="tipoFiltro === 'anio'"
          class="grid grid-cols-1 gap-4 animate-fade-in"
        >
          <div class="form-group" style="margin-bottom: 0">
            <label
              class="form-label"
              style="font-weight: 500; margin-bottom: 6px"
              >Seleccionar Año</label
            >
            <select
              v-model="anioSeleccionadoSimple"
              class="form-input"
              style="height: 38px"
            >
              <option v-for="y in ANIOS" :key="y" :value="y">{{ y }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Filtros Adicionales: Estado, Canchas y Orden -->
      <div v-if="showDetalleFiltros" class="flex flex-wrap items-center gap-2">
        <!-- Estado -->
        <div class="flex flex-col">
          <label class="text-[11px] font-medium text-slate-500 mb-1">Estado</label>
          <select
            :value="estado"
            @change="$emit('update:estado', $event.target.value)"
            class="form-input text-xs h-[38px] px-2.5 rounded-lg border border-slate-200 bg-white"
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

        <!-- Canchas (Filtro por Cancha única o múltiple) -->
        <div class="flex flex-col">
          <label class="text-[11px] font-medium text-slate-500 mb-1">Cancha</label>
          <select
            :value="selectedCanchaId"
            @change="handleCanchaChange($event.target.value)"
            class="form-input text-xs h-[38px] px-2.5 rounded-lg border border-slate-200 bg-white max-w-[160px] truncate"
          >
            <option value="">Todas las canchas</option>
            <option
              v-for="c in canchasDisponibles"
              :key="c.id || c.idCancha"
              :value="c.id || c.idCancha"
            >
              {{ c.nombre || c.nombreCancha }}
            </option>
          </select>
        </div>

        <!-- Dirección Orden (DESC/ASC) -->
        <div v-if="showOrden" class="flex flex-col">
          <label class="text-[11px] font-medium text-slate-500 mb-1">Orden</label>
          <button
            type="button"
            class="btn h-[38px] px-3 flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200"
            @click="toggleOrden"
            title="Cambiar dirección de orden"
          >
            <i
              :class="['ti', localOrden === 'DESC' ? 'ti-sort-descending' : 'ti-sort-ascending']"
            ></i>
            <span>{{ localOrden === 'DESC' ? 'Recientes' : 'Antiguos' }}</span>
          </button>
        </div>
      </div>

      <!-- Acciones de Búsqueda y Orden -->
      <div class="flex gap-2 flex-wrap items-center">
        <button
          type="button"
          class="btn"
          @click="handleReiniciar"
          style="height: 38px"
          title="Restablecer fechas del mes"
        >
          <i class="ti ti-refresh text-slate-500"></i> Reiniciar
        </button>
        <button
          type="button"
          class="btn primary"
          @click="aplicarFiltro"
          style="height: 38px"
        >
          <i class="ti ti-search"></i> Filtrar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";

const props = defineProps({
  fechaInicio: {
    type: String,
    required: true,
  },
  fechaFin: {
    type: String,
    required: true,
  },
  orden: {
    type: String,
    default: "DESC",
  },
  showOrden: {
    type: Boolean,
    default: false,
  },
  showDetalleFiltros: {
    type: Boolean,
    default: false,
  },
  estado: {
    type: [String, Number],
    default: "",
  },
  idsCanchas: {
    type: Array,
    default: () => [],
  },
  canchasDisponibles: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  "update:fechaInicio",
  "update:fechaFin",
  "update:orden",
  "update:estado",
  "update:idsCanchas",
  "buscar",
  "reiniciar",
]);

const tipoFiltro = ref("rango"); // 'rango' | 'mes' | 'intervalo' | 'anio'

const localOrden = ref(props.orden || "DESC");
watch(
  () => props.orden,
  (val) => {
    if (val) localOrden.value = val;
  },
);

const toggleOrden = () => {
  localOrden.value = localOrden.value === "DESC" ? "ASC" : "DESC";
  emit("update:orden", localOrden.value);
};

// Cancha individual seleccionada para el filtro
const selectedCanchaId = computed(() => {
  if (Array.isArray(props.idsCanchas) && props.idsCanchas.length > 0) {
    return props.idsCanchas[0];
  }
  return "";
});

const handleCanchaChange = (val) => {
  if (!val) {
    emit("update:idsCanchas", []);
  } else {
    emit("update:idsCanchas", [Number(val)]);
  }
};

// Rango libre local state
const localFechaInicio = ref(props.fechaInicio);
const localFechaFin = ref(props.fechaFin);

// Por mes local state
const mesSeleccionado = ref(new Date().getMonth() + 1);
const anioSeleccionado = ref(new Date().getFullYear());

// Intervalo local state
const mesInicio = ref(new Date().getMonth() + 1);
const anioInicio = ref(new Date().getFullYear());
const mesFin = ref(new Date().getMonth() + 1);
const anioFin = ref(new Date().getFullYear());

// Por año local state
const anioSeleccionadoSimple = ref(new Date().getFullYear());

const MESES = [
  { val: 1, label: "Enero" },
  { val: 2, label: "Febrero" },
  { val: 3, label: "Marzo" },
  { val: 4, label: "Abril" },
  { val: 5, label: "Mayo" },
  { val: 6, label: "Junio" },
  { val: 7, label: "Julio" },
  { val: 8, label: "Agosto" },
  { val: 9, label: "Septiembre" },
  { val: 10, label: "Octubre" },
  { val: 11, label: "Noviembre" },
  { val: 12, label: "Diciembre" },
];

const currentYear = new Date().getFullYear();
const ANIOS = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);

watch(
  () => props.fechaInicio,
  (newVal) => {
    localFechaInicio.value = newVal;
  },
);

watch(
  () => props.fechaFin,
  (newVal) => {
    localFechaFin.value = newVal;
  },
);

const aplicarFiltro = () => {
  let inicio = "";
  let fin = "";

  if (tipoFiltro.value === "rango") {
    inicio = localFechaInicio.value;
    fin = localFechaFin.value;
  } else if (tipoFiltro.value === "mes") {
    const year = anioSeleccionado.value;
    const month = mesSeleccionado.value;
    const lastDay = new Date(year, month, 0).getDate();
    const monthStr = String(month).padStart(2, "0");
    inicio = `${year}-${monthStr}-01`;
    fin = `${year}-${monthStr}-${String(lastDay).padStart(2, "0")}`;
  } else if (tipoFiltro.value === "intervalo") {
    const yIni = anioInicio.value;
    const mIni = String(mesInicio.value).padStart(2, "0");
    inicio = `${yIni}-${mIni}-01`;

    const yFin = anioFin.value;
    const mFin = mesFin.value;
    const lastDay = new Date(yFin, mFin, 0).getDate();
    fin = `${yFin}-${String(mFin).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  } else if (tipoFiltro.value === "anio") {
    const year = anioSeleccionadoSimple.value;
    inicio = `${year}-01-01`;
    fin = `${year}-12-31`;
  }

  emit("update:fechaInicio", inicio);
  emit("update:fechaFin", fin);
  emit("buscar");
};

const handleReiniciar = () => {
  tipoFiltro.value = "rango";
  localOrden.value = "DESC";
  emit("update:orden", "DESC");
  emit("update:estado", "");
  emit("update:idsCanchas", []);
  emit("reiniciar");
};
</script>

<style scoped></style>
