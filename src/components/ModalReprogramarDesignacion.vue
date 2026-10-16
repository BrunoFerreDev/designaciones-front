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
          📅 Reprogramar Designación
        </h3>
        <div style="font-size: 12px; color: var(--color-text-secondary)">
          Cancha:
          <strong style="color: var(--color-text-primary)">{{
            canchaName
          }}</strong>
          · Fecha actual: {{ designacion?.fecha ? formatFecha(designacion.fecha) : "" }}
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
        background: #fffbeb;
        color: #92400e;
        border: 1px solid #fde68a;
        padding: 12px;
        font-size: 12px;
        border-radius: 8px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        line-height: 1.45;
      "
    >
      <i class="ti ti-calendar-event text-base mt-0.5 shrink-0"></i>
      <div>
        <strong>Reprogramación Directa (Sin Duplicados):</strong> Se actualizará la fecha sobre la
        misma entidad (#{{ designacionId }}), reactivándola en estado editable con su cuadrilla asignada.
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

    <!-- Nueva Fecha y Hora -->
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
        Nueva Fecha y Hora:
      </label>
      <input
        type="datetime-local"
        v-model="nuevaFecha"
        class="form-input"
        style="
          font-size: 13px;
          padding: 8px 12px;
          width: 100%;
          border-radius: 8px;
        "
      />
      <div
        style="
          font-size: 11px;
          color: var(--color-text-secondary);
          margin-top: 4px;
        "
      >
        Sugerencia automática: 7 días después a la misma hora. Puedes modificarla.
      </div>
    </div>

    <!-- Motivo / Nota -->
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
        Motivo de la reprogramación:
      </label>
      <input
        type="text"
        v-model="motivo"
        class="form-input"
        placeholder="Ej: Reprogramada para el próximo sábado..."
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
        @click="handleConfirmReprogramar"
        :disabled="loading || !nuevaFecha"
        style="
          background: #d97706;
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
        <i v-else class="ti ti-calendar-time"></i>
        <span>{{ loading ? "Reprogramando..." : "Confirmar Reprogramación" }}</span>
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
  formatFecha,
  formatLocalDateTime,
  reprogramarDesignacionManual,
} from "../store";

const loading = ref(false);
const errorMessage = ref("");
const nuevaFecha = ref("");
const motivo = ref("Reprogramada para la semana siguiente");

const suggestions = [
  "Reprogramada para el próximo sábado",
  "Reprogramada para el próximo domingo",
  "Reprogramada por suspensión climática",
  "Nueva fecha fijada por la organización",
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

onMounted(() => {
  if (state.form?.nuevaFecha) {
    nuevaFecha.value = state.form.nuevaFecha;
  } else if (designacion.value?.fecha) {
    try {
      const d = new Date(designacion.value.fecha.replace(" ", "T"));
      d.setDate(d.getDate() + 7);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const hh = String(d.getHours()).padStart(2, "0");
      const min = String(d.getMinutes()).padStart(2, "0");
      nuevaFecha.value = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
    } catch (e) {
      console.warn("Error defaulting date", e);
    }
  }
  if (state.form?.motivo) {
    motivo.value = state.form.motivo;
  }
});

const handleConfirmReprogramar = async () => {
  if (!designacionId.value) return;
  loading.value = true;
  errorMessage.value = "";
  try {
    const formattedDate = nuevaFecha.value
      ? formatLocalDateTime(nuevaFecha.value)
      : null;
    await reprogramarDesignacionManual(
      designacionId.value,
      formattedDate,
      motivo.value.trim() || undefined,
    );
    closeModal();
  } catch (error) {
    console.error("Error al reprogramar designación:", error);
    let msg = "No se pudo reprogramar la designación.";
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

