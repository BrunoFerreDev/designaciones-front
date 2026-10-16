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
          🌧️ Suspender Jornada
        </h3>
        <div style="font-size: 12px; color: var(--color-text-secondary)">
          Cancha:
          <strong style="color: var(--color-text-primary)">{{
            canchaName
          }}</strong>
          · Fecha: {{ designacion?.fecha ? formatFecha(designacion.fecha) : "" }}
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

    <!-- Info Alert -->
    <div
      class="alert mb-4"
      style="
        background: #faf5ff;
        color: #6b21a8;
        border: 1px solid #e9d5ff;
        padding: 12px;
        font-size: 12px;
        border-radius: 8px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        line-height: 1.45;
      "
    >
      <i class="ti ti-info-circle text-base mt-0.5 shrink-0"></i>
      <div>
        <strong>Congelamiento de Cuadrilla:</strong> Al suspender la jornada, el estado pasará a
        <strong>"Suspendida / Por reprogramar" (Estado 5)</strong> y se capturará la foto de los
        árbitros asignados para preservar la trazabilidad histórica al reprogramar.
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

    <!-- Motivo de la suspensión -->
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
        Motivo de la suspensión:
      </label>
      <textarea
        v-model="motivo"
        class="form-input"
        rows="3"
        placeholder="Ej: Suspendida por condiciones climáticas (lluvia torrencial y cancha inundada)..."
        style="
          resize: vertical;
          font-size: 13px;
          padding: 8px 12px;
          width: 100%;
          border-radius: 8px;
        "
      ></textarea>

      <!-- Botones de sugerencias rápidas -->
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
        @click="handleConfirmSuspender"
        :disabled="loading"
        style="
          background: #7c3aed;
          color: white;
          border: none;
          min-width: 150px;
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
        <i v-else class="ti ti-player-pause"></i>
        <span>{{ loading ? "Suspendiendo..." : "Confirmar Suspensión" }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import {
  state,
  closeModal,
  getCancha,
  formatFecha,
  suspenderDesignacionManual,
} from "../store";

const loading = ref(false);
const errorMessage = ref("");
const motivo = ref(
  state.form?.motivo || "Suspendida por condiciones climáticas",
);

const suggestions = [
  "Suspendida por condiciones climáticas",
  "Lluvia torrencial y cancha anegada",
  "Alerta meteorológico preventivo",
  "Falta de suministro eléctrico",
  "Inconvenientes de fuerza mayor en predio",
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
  const found = list.find((d) => (d.idDesignacion || d.id) === id);
  if (found) return found;
  if (
    state.modal?.data &&
    (state.modal.data.idDesignacion || state.modal.data.id) === id
  ) {
    return state.modal.data;
  }
  return null;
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

const handleConfirmSuspender = async () => {
  if (!designacionId.value) return;
  loading.value = true;
  errorMessage.value = "";
  try {
    await suspenderDesignacionManual(
      designacionId.value,
      motivo.value.trim() || "Suspendida por condiciones climáticas",
    );
    closeModal();
  } catch (error) {
    console.error("Error al suspender designación:", error);
    let msg = "No se pudo suspender la designación.";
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

