<template>
  <div style="display: flex; flex-direction: column; gap: 1.5rem">
    <!-- Modal Header -->
    <div
      style="
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 1px solid var(--color-border-tertiary);
        padding-bottom: 1rem;
      "
    >
      <div>
        <h3
          style="
            font-size: 16px;
            font-weight: 600;
            color: var(--color-text-primary);
            margin-bottom: 4px;
          "
        >
          👥 Gestionar Árbitros
        </h3>
        <div style="font-size: 12px; color: var(--color-text-secondary)">
          Cancha:
          <strong style="color: var(--color-text-primary)">{{
            canchaName
          }}</strong>
          · Fecha: {{ designacion?.fecha }}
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

    <!-- Pestañas del Modal -->
    <div class="tab-row" style="margin-bottom: 0.25rem">
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'assign' }]"
        @click="activeTab = 'assign'"
      >
        <i class="ti ti-user-check" style="margin-right: 6px"></i>Asignar
        árbitros
        <span
          class="badge badge-gray"
          style="margin-left: 6px; font-size: 10px; padding: 1px 6px"
        >
          {{ assignedReferees.length }}/{{ requiredCount }}
        </span>
      </button>
      <button
        type="button"
        :class="['tab-btn', { active: activeTab === 'history' }]"
        @click="activeTab = 'history'"
      >
        <i class="ti ti-history" style="margin-right: 6px"></i>Últimas 3 designaciones
      </button>
    </div>

    <!-- Pestaña 1: Asignación y gestión actual -->
    <div
      v-show="activeTab === 'assign'"
      style="display: flex; flex-direction: column; gap: 1.5rem"
    >
      <!-- Info Alert (Requirement and Current Count) -->
      <div
        :class="isComplete ? 'alert alert-success' : 'alert alert-warning'"
        style="
          margin-bottom: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
        "
      >
        <i
          :class="isComplete ? 'ti ti-check' : 'ti ti-alert-triangle'"
          style="font-size: 18px"
        ></i>
        <div style="font-size: 12px; line-height: 1.4">
          <strong>{{
            isComplete ? "Designación Completa" : "Designación Incompleta"
          }}</strong
          ><br />
          Requiere mínimo <strong>{{ requiredCount }}</strong> árbitros.
          Actualmente hay
          <strong>{{ assignedReferees.length }}</strong> asignados.
        </div>
      </div>

      <!-- Aviso Cancha Requiere Viaje / Chofer -->
      <div
        v-if="necesitaViaje"
        class="alert"
        style="
          margin-bottom: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #fde68a;
          font-size: 12px;
          border-radius: 8px;
        "
      >
        <i class="ti ti-car" style="font-size: 18px; shrink: 0"></i>
        <div>
          <strong>Cancha con traslado / viaje:</strong> La cuadrilla debe
          incluir al menos un árbitro con vehículo o chofer asignado para ser
          válida.
        </div>
      </div>

      <!-- Error Alert if any -->
      <div
        v-if="errorMessage"
        class="alert alert-red"
        :style="
          isViajeError
            ? 'background: #fff1f2; color: #9f1239; border: 1px solid #fecdd3; padding: 12px; font-size: 12px; display: flex; align-items: center; gap: 8px;'
            : 'background: #fcebeb; color: #a32d2d; border: 0.5px solid #f5c2c2; padding: 12px; font-size: 12px; display: flex; align-items: center; gap: 8px;'
        "
      >
        <div
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            gap: 12px;
            flex-wrap: wrap;
          "
        >
          <div style="display: flex; align-items: center; gap: 8px; flex: 1">
            <i
              :class="isViajeError ? 'ti ti-car-off' : 'ti ti-alert-circle'"
              style="font-size: 18px; shrink: 0"
            ></i>
            <span>{{ errorMessage }}</span>
          </div>
          <button
            v-if="canForceAssign && refereeIdToForce"
            @click="forceAssignReferee"
            class="btn"
            style="
              background: #dc2626;
              color: white;
              border: none;
              padding: 6px 14px;
              font-size: 12px;
              font-weight: 600;
              border-radius: 6px;
              white-space: nowrap;
              cursor: pointer;
              display: flex;
              align-items: center;
              gap: 6px;
            "
            :disabled="forcing"
          >
            <i
              v-if="forcing"
              class="ti ti-loader"
              style="animation: spin 1s linear infinite"
            ></i>
            <i v-else class="ti ti-bolt"></i>
            <span>Forzar Asignación</span>
          </button>
        </div>
      </div>

      <!-- Section: Assigned Referees -->
      <div>
        <div
          style="
            font-size: 13px;
            font-weight: 600;
            color: var(--color-text-secondary);
            margin-bottom: 0.75rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
          "
        >
          <span>🏃‍♂️ Árbitros Asignados ({{ assignedReferees.length }})</span>
        </div>

        <div
          v-if="loadingAssigned"
          style="
            text-align: center;
            padding: 1.5rem;
            color: var(--color-text-secondary);
            font-size: 13px;
          "
        >
          <i
            class="ti ti-loader"
            style="
              font-size: 20px;
              animation: spin 1s linear infinite;
              display: inline-block;
              margin-right: 6px;
            "
          ></i>
          Cargando asignaciones...
        </div>

        <div
          v-else-if="assignedReferees.length === 0"
          style="
            background: var(--color-background-secondary);
            border: 1px dashed var(--color-border-primary);
            border-radius: 8px;
            padding: 2rem 1rem;
            text-align: center;
            color: var(--color-text-secondary);
            font-size: 12px;
          "
        >
          No hay árbitros asignados actualmente para esta fecha.<br />
          Usa el buscador inferior para añadir uno.
        </div>

        <div
          v-else
          style="
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: 200px;
            overflow-y: auto;
            padding-right: 4px;
          "
        >
          <div
            v-for="arb in assignedReferees"
            :key="arb.idDesignados || arb.id"
            class="card"
            style="
              padding: 10px 12px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              background: var(--color-background-primary);
              border-color: var(--color-border-tertiary);
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
              transition: transform 0.2s;
            "
          >
            <div style="display: flex; align-items: center; gap: 10px">
              <div
                class="arb-avatar"
                style="
                  width: 28px;
                  height: 28px;
                  font-size: 11px;
                  background: #e1f5ee;
                  color: #0f6e56;
                "
              >
                {{ arb.arbitro?.nombre?.charAt(0)
                }}{{ arb.arbitro?.apellido?.charAt(0) }}
              </div>
              <div>
                <div
                  style="
                    font-size: 13px;
                    font-weight: 500;
                    color: var(--color-text-primary);
                  "
                >
                  {{ arb.arbitro?.nombre }} {{ arb.arbitro?.apellido }}
                </div>
                <div
                  style="
                    font-size: 10px;
                    color: var(--color-text-secondary);
                    display: flex;
                    gap: 6px;
                    align-items: center;
                    margin-top: 2px;
                  "
                >
                  <span
                    class="badge badge-gray"
                    style="font-size: 9px; padding: 1px 5px"
                    >{{ arb.arbitro?.categoria }}</span
                  >
                  <span>·</span>
                  <span
                    >{{ arb.partidosDirigidos || 0 }} partidos dirigidos</span
                  >
                </div>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 6px">
              <button
                @click="openReemplazarModal(arb)"
                class="btn"
                style="
                  padding: 6px 10px;
                  border-radius: 6px;
                  border: 1px solid #93c5fd;
                  background: #eff6ff;
                  color: #2563eb;
                  font-size: 12px;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                "
                title="Reemplazar árbitro en la cuadrilla"
              >
                <i class="ti ti-arrows-exchange"></i>
                <span>Reemplazar</span>
              </button>

              <button
                @click="removeReferee(arb.arbitro?.idArbitro)"
                class="btn danger"
                style="
                  padding: 6px;
                  border-radius: 6px;
                  border: none;
                  font-size: 14px;
                "
                title="Quitar de la designación"
              >
                <i class="ti ti-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Section: Assign New Referee -->
      <div
        style="
          border-top: 1px solid var(--color-border-tertiary);
          padding-top: 1.25rem;
        "
      >
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.75rem;
            flex-wrap: wrap;
            gap: 8px;
          "
        >
          <div
            style="
              font-size: 13px;
              font-weight: 600;
              color: var(--color-text-secondary);
            "
          >
            ➕ Asignar Árbitro Disponible
          </div>
          <label
            style="
              display: flex;
              align-items: center;
              gap: 6px;
              font-size: 11px;
              color: var(--color-text-secondary);
              cursor: pointer;
              user-select: none;
            "
          >
            <input type="checkbox" v-model="filterByDay" />
            <span
              >Filtrar por día ({{
                isSaturday ? "Sáb" : isSunday ? "Dom" : "Otro"
              }})</span
            >
          </label>
        </div>

        <div style="display: flex; gap: 10px; align-items: center">
          <div style="flex: 1; position: relative">
            <select
              v-model.number="selectedRefereeId"
              class="form-input"
              style="height: 38px; font-size: 13px; padding-right: 24px"
              :disabled="loadingAvailable"
            >
              <option :value="null" disabled>
                Selecciona un árbitro disponible...
              </option>
              <option
                v-for="arb in filteredAvailableReferees"
                :key="arb.idArbitro"
                :value="arb.idArbitro"
              >
                {{ arb.nombre }} {{ arb.apellido }} ({{ arb.categoria }}) · [{{
                  getAvailabilityText(arb)
                }}]
              </option>
            </select>
            <div
              v-if="loadingAvailable"
              style="position: absolute; right: 8px; top: 11px"
            >
              <i
                class="ti ti-loader"
                style="
                  animation: spin 1s linear infinite;
                  font-size: 16px;
                  color: var(--color-text-secondary);
                "
              ></i>
            </div>
          </div>

          <button
            @click="assignReferee()"
            class="btn primary"
            style="
              height: 38px;
              white-space: nowrap;
              padding: 0 16px;
              font-weight: 500;
            "
            :disabled="!selectedRefereeId || assigning"
          >
            <span v-if="assigning">
              <i
                class="ti ti-loader"
                style="animation: spin 1s linear infinite; margin-right: 4px"
              ></i>
            </span>
            <span v-else>Asignar</span>
          </button>
        </div>
        <div
          style="
            font-size: 11px;
            color: var(--color-text-secondary);
            margin-top: 6px;
            padding-left: 2px;
          "
        >
          Solo se listan árbitros que están marcados como
          <strong style="color: #0f6e56">disponibles</strong> en el sistema y no
          están ya asignados en esta designación.
        </div>
      </div>
    </div>

    <!-- Pestaña 2: Últimos designados en esta cancha -->
    <div v-show="activeTab === 'history'">
      <ModalUltimosDesignadosCancha
        :cancha-id="canchaId"
        :cancha-name="canchaName"
        :current-designacion-id="designacion?.idDesignacion || designacion?.id"
        :current-fecha="designacion?.fecha"
        :assigned-referees="assignedReferees"
        :available-referees="filteredAvailableReferees"
        :assigning="assigning"
        @assign-referee="handleAssignFromHistory"
      />
    </div>

    <!-- Modal Footer -->
    <div
      class="modal-footer"
      style="
        margin-top: 0.5rem;
        border-top: 1px solid var(--color-border-tertiary);
        padding-top: 1rem;
      "
    >
      <button @click="closeModal" class="btn" style="padding: 8px 16px">
        Cerrar
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, ref } from "vue";
import { closeModal, openModal } from "../store";
import { useGestionarArbitros } from "../composables/useGestionarArbitros";
import ModalUltimosDesignadosCancha from "./ModalUltimosDesignadosCancha.vue";

const activeTab = ref("assign");

const {
  designacionId,
  designacion,
  canchaName,
  canchaId,
  necesitaViaje,
  requiredCount,
  assignedReferees,
  filteredAvailableReferees,
  selectedRefereeId,
  filterByDay,
  canForceAssign,
  refereeIdToForce,
  forcing,
  loadingAssigned,
  loadingAvailable,
  assigning,
  errorMessage,
  isComplete,
  isSaturday,
  isSunday,
  getAvailabilityText,
  loadAssigned,
  loadAvailable,
  assignReferee,
  forceAssignReferee,
  removeReferee,
} = useGestionarArbitros({ isHistorico: false });

const openReemplazarModal = (arb) => {
  openModal("reemplazarArbitro", designacionId.value, {
    designacion: designacion.value,
    idArbitroActual: arb.arbitro?.idArbitro || arb.idArbitro || arb.id,
    arbitro: arb.arbitro || arb,
  });
};

const handleAssignFromHistory = async (arbitroId) => {
  const result = await assignReferee(arbitroId);
  if (!result?.success) {
    activeTab.value = "assign";
  }
};

const isViajeError = computed(() => {
  const msg = (errorMessage.value || "").toLowerCase();
  return (
    msg.includes("viaje") ||
    msg.includes("chofer") ||
    msg.includes("vehículo") ||
    msg.includes("vehiculo")
  );
});

onMounted(() => {
  loadAssigned();
  loadAvailable();
});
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
