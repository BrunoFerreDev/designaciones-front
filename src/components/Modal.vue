<template>
  <div class="modal" :style="modalStyle" @click.stop>
    <!-- Formulario de Cancha (crear/editar) -->
    <ModalCanchaForm
      v-if="
        state.modal.type === 'addCancha' || state.modal.type === 'editCancha'
      "
    />

    <!-- Formulario de Árbitro -->
    <ModalArbitroForm
      v-if="
        state.modal.type === 'addArbitro' || state.modal.type === 'editArbitro'
      "
    />

    <!-- Wizard de Designación -->
    <DesignacionWizard v-if="state.modal.type === 'addDesignacion'" />

    <!-- Gestionar Árbitros -->
    <ModalGestionarArbitros v-if="state.modal.type === 'manageReferees'" />

    <!-- Gestionar Árbitros Viejas -->
    <ModalGestionarArbitrosViejas
      v-if="state.modal.type === 'manageRefereesViejas'"
    />

    <!-- Compartir WhatsApp -->
    <ModalWhatsapp v-if="state.modal.type === 'whatsappMessage'" />

    <!-- Ver Detalle de Designación -->
    <ModalDetalleDesignacion
      v-if="
        state.modal.type === 'viewDesignacion' ||
        state.modal.type === 'detalleDesignacion'
      "
    />

    <!-- Ver Detalle de Suspensión -->
    <ModalVerSuspencion
      v-if="
        state.modal.type === 'viewSuspension' ||
        state.modal.type === 'verSuspencion'
      "
    />

    <!-- Cambiar Estado de Designación -->
    <ModalCambiarEstado
      v-if="
        state.modal.type === 'changeStatus' ||
        state.modal.type === 'cambiarEstado'
      "
    />

    <!-- Editar Designación -->
    <ModalEditDesignacion v-if="state.modal.type === 'editDesignacion'" />

    <!-- Resumen de Árbitros por Día -->
    <ModalArbitrosPorDia v-if="state.modal.type === 'arbitrosPorDia'" />

    <!-- Comparativa de Fines de Semana -->
    <ModalComparativaFinesDeSemana
      v-if="state.modal.type === 'comparativaWeekend'"
    />

    <!-- Aranceles Vigentes -->
    <ModalArancelesVigentes v-if="state.modal.type === 'arancelesVigentes'" />

    <!-- Suspender Designación -->
    <ModalSuspenderDesignacion
      v-if="state.modal.type === 'suspenderDesignacion'"
    />

    <!-- Reprogramar Designación -->
    <ModalReprogramarDesignacion
      v-if="state.modal.type === 'reprogramarDesignacion'"
    />

    <!-- Reemplazar Árbitro -->
    <ModalReemplazarArbitro
      v-if="state.modal.type === 'reemplazarArbitro'"
    />

    <!-- Historial y Trazabilidad -->
    <ModalHistorialDesignacion
      v-if="state.modal.type === 'historialDesignacion'"
    />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { state } from "../store";
import ModalCanchaForm from "./ModalCanchaForm.vue";
import ModalArbitroForm from "./ModalArbitroForm.vue";
import DesignacionWizard from "./DesignacionWizard.vue";
import ModalGestionarArbitros from "./ModalGestionarArbitros.vue";
import ModalGestionarArbitrosViejas from "./ModalGestionarArbitrosViejas.vue";
import ModalWhatsapp from "./ModalWhatsapp.vue";
import ModalVerSuspencion from "./ModalVerSuspencion.vue";
import ModalDetalleDesignacion from "./ModalDetalleDesignacion.vue";
import ModalCambiarEstado from "./ModalCambiarEstado.vue";
import ModalEditDesignacion from "./ModalEditDesignacion.vue";
import ModalArbitrosPorDia from "./ModalArbitrosPorDia.vue";
import ModalComparativaFinesDeSemana from "./ModalComparativaFinesDeSemana.vue";
import ModalArancelesVigentes from "./ModalArancelesVigentes.vue";
import ModalSuspenderDesignacion from "./ModalSuspenderDesignacion.vue";
import ModalReprogramarDesignacion from "./ModalReprogramarDesignacion.vue";
import ModalReemplazarArbitro from "./ModalReemplazarArbitro.vue";
import ModalHistorialDesignacion from "./ModalHistorialDesignacion.vue";

const modalStyle = computed(() => {
  const type = state.modal?.type;
  const largeModals = [
    "addDesignacion",
    "manageReferees",
    "manageRefereesViejas",
    "arbitrosPorDia",
    "comparativaWeekend",
  ];
  if (largeModals.includes(type)) {
    return {
      width: "95vw",
      maxWidth: "1050px",
      maxHeight: "92vh",
    };
  }
  if (type === "historialDesignacion") {
    return {
      width: "95vw",
      maxWidth: "880px",
      maxHeight: "90vh",
    };
  }
  if (type === "arancelesVigentes") {
    return {
      width: "95vw",
      maxWidth: "760px",
      maxHeight: "90vh",
    };
  }
  if (type === "viewDesignacion" || type === "detalleDesignacion") {
    return {
      width: "95vw",
      maxWidth: "680px",
      maxHeight: "90vh",
    };
  }
  if (
    type === "viewSuspension" ||
    type === "verSuspencion" ||
    type === "reemplazarArbitro" ||
    type === "suspenderDesignacion" ||
    type === "reprogramarDesignacion"
  ) {
    return {
      width: "95vw",
      maxWidth: "560px",
      maxHeight: "90vh",
    };
  }
  return {
    width: "95vw",
    maxWidth: "500px",
    maxHeight: "90vh",
  };
});
</script>
