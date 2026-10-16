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
        margin-bottom: 1.25rem;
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
          ⇄ Reemplazar Árbitro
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

    <!-- Árbitro Saliente Card -->
    <div
      class="p-3 bg-red-50/70 border border-red-100 rounded-lg mb-4 flex items-center justify-between text-xs"
    >
      <div class="flex items-center gap-2.5">
        <div
          class="w-7 h-7 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold text-xs"
        >
          <i class="ti ti-user-x"></i>
        </div>
        <div>
          <span class="text-[10px] text-red-600 font-semibold uppercase tracking-wider block">
            Árbitro Saliente (Sale de Cuadrilla)
          </span>
          <span class="font-bold text-slate-800 text-sm">
            {{ arbitroActualNombre }}
          </span>
          <span v-if="arbitroActualCategoria" class="badge badge-gray ml-2 text-[10px]">
            {{ arbitroActualCategoria }}
          </span>
        </div>
      </div>
    </div>

    <!-- Error Alert if any -->
    <div
      v-if="errorMessage"
      class="alert alert-red mb-4"
      style="
        background: #fcebeb;
        color: #a32d2d;
        border: 0.5px solid #f5c2c2;
        padding: 10px 12px;
        font-size: 12px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
      "
    >
      <i class="ti ti-alert-circle text-base"></i>
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Selector Árbitro Entrante -->
    <div class="form-group mb-4">
      <label
        class="form-label"
        style="
          font-weight: 600;
          font-size: 13px;
          margin-bottom: 6px;
          display: block;
        "
      >
        Árbitro Entrante (Reemplazo):
      </label>

      <!-- Search / filter input -->
      <div class="relative mb-2">
        <input
          type="text"
          v-model="searchQuery"
          class="form-input text-xs"
          placeholder="Buscar por nombre, apellido o categoría..."
          style="padding: 6px 10px; width: 100%; border-radius: 6px"
        />
      </div>

      <select
        v-model="idArbitroNuevo"
        class="form-input"
        style="
          font-size: 13px;
          padding: 8px 12px;
          width: 100%;
          border-radius: 8px;
        "
      >
        <option :value="null" disabled>-- Selecciona un árbitro disponible --</option>
        <option
          v-for="arb in filteredCandidates"
          :key="arb.idArbitro"
          :value="arb.idArbitro"
        >
          {{ arb.nombre }} {{ arb.apellido }} · [{{ arb.categoria }}] {{ arb.tieneAuto ? '🚗 Auto' : '' }} ({{ arb.designaciones || 0 }} part.)
        </option>
      </select>
      <div
        v-if="filteredCandidates.length === 0"
        class="text-xs text-slate-400 mt-1 italic"
      >
        No hay árbitros disponibles que coincidan con la búsqueda.
      </div>
    </div>

    <!-- Motivo del reemplazo -->
    <div class="form-group mb-4">
      <label
        class="form-label"
        style="
          font-weight: 600;
          font-size: 13px;
          margin-bottom: 6px;
          display: block;
        "
      >
        Motivo del cambio:
      </label>
      <input
        type="text"
        v-model="motivo"
        class="form-input"
        placeholder="Ej: No disponible para la fecha reprogramada / Lesión..."
        style="
          font-size: 13px;
          padding: 8px 12px;
          width: 100%;
          border-radius: 8px;
        "
      />

      <!-- Quick suggestions -->
      <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px">
        <button
          type="button"
          v-for="sug in suggestions"
          :key="sug"
          @click="motivo = sug"
          class="btn"
          style="
            padding: 3px 8px;
            font-size: 11px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            color: #475569;
          "
        >
          {{ sug }}
        </button>
      </div>
    </div>

    <!-- Footer -->
    <div
      class="modal-footer"
      style="
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        border-top: 1px solid var(--color-border-tertiary);
        padding-top: 1rem;
        margin-top: 0.5rem;
      "
    >
      <button class="btn" @click="closeModal" :disabled="loading">
        Cancelar
      </button>
      <button
        class="btn"
        @click="handleConfirmReemplazar"
        :disabled="loading || !idArbitroNuevo"
        style="
          background: #2563eb;
          color: white;
          border: none;
          min-width: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
        "
      >
        <i
          v-if="loading"
          class="ti ti-loader"
          style="animation: spin 1s linear infinite"
        ></i>
        <i v-else class="ti ti-arrows-exchange"></i>
        <span>{{ loading ? "Reemplazando..." : "Confirmar Reemplazo" }}</span>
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
  getArbitro,
  loadArbitros,
  isArbitroActivo,
  reemplazarArbitroManual,
} from "../store";

const loading = ref(false);
const errorMessage = ref("");
const idArbitroNuevo = ref(null);
const motivo = ref("");
const searchQuery = ref("");

const suggestions = [
  "No disponible para la fecha reprogramada",
  "Baja por lesión o problema físico",
  "Compromiso particular / Motivos personales",
  "Reorganización de cuadrilla",
];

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
    state.modal?.data?.designacion ||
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

const idArbitroActual = computed(() => {
  return (
    state.form?.idArbitroActual ||
    state.modal?.data?.idArbitroActual ||
    state.modal?.data?.arbitro?.idArbitro ||
    state.modal?.data?.idArbitro ||
    null
  );
});

const arbitroActualObj = computed(() => {
  const id = idArbitroActual.value;
  if (!id) return null;
  return (
    getArbitro(id) ||
    state.modal?.data?.arbitro ||
    state.modal?.data?.arbitroActual ||
    null
  );
});

const arbitroActualNombre = computed(() => {
  const a = arbitroActualObj.value;
  if (a) return `${a.nombre} ${a.apellido}`;
  return `Árbitro #${idArbitroActual.value}`;
});

const arbitroActualCategoria = computed(() => {
  return arbitroActualObj.value?.categoria || "";
});

onMounted(async () => {
  if (!state.arbitros || state.arbitros.length === 0) {
    try {
      await loadArbitros();
    } catch (e) {
      console.warn("Error loading arbitros:", e);
    }
  }
  if (state.form?.motivo) {
    motivo.value = state.form.motivo;
  }
});

const assignedIds = computed(() => {
  const id = designacionId.value;
  const mapList = state.arbitrosDesignadosMap[id] || [];
  return mapList.map((asg) =>
    String(asg.arbitro?.idArbitro || asg.idArbitro || asg.id),
  );
});

const availableCandidates = computed(() => {
  const currentActual = String(idArbitroActual.value);
  return (state.arbitros || []).filter((a) => {
    if (!isArbitroActivo(a)) return false;
    const strId = String(a.idArbitro);
    if (strId === currentActual) return false;
    if (assignedIds.value.includes(strId)) return false;
    return true;
  });
});

const filteredCandidates = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return availableCandidates.value;
  return availableCandidates.value.filter((a) => {
    const fullName = `${a.nombre} ${a.apellido}`.toLowerCase();
    const cat = (a.categoria || "").toLowerCase();
    return fullName.includes(q) || cat.includes(q);
  });
});

const handleConfirmReemplazar = async () => {
  if (!designacionId.value || !idArbitroActual.value || !idArbitroNuevo.value) {
    errorMessage.value = "Por favor selecciona el árbitro entrante.";
    return;
  }
  loading.value = true;
  errorMessage.value = "";
  try {
    await reemplazarArbitroManual(
      designacionId.value,
      idArbitroActual.value,
      idArbitroNuevo.value,
      motivo.value.trim() || undefined,
    );
    closeModal();
  } catch (error) {
    console.error("Error al reemplazar árbitro:", error);
    let msg = "No se pudo realizar el reemplazo del árbitro.";
    if (error.response?.data) {
      if (typeof error.response.data === "string") {
        msg = error.response.data;
      } else if (typeof error.response.data === "object") {
        msg = error.response.data.message || error.response.data.error || msg;
      }
    } else {
      msg = error.message || msg;
    }
    errorMessage.value = msg;
  } finally {
    loading.value = false;
  }
};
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

