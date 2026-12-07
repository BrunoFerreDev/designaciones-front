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
import { computed, defineAsyncComponent } from "vue";
import { state } from "../store";

const ModalCanchaForm = defineAsyncComponent(() => import("./ModalCanchaForm.vue"));
const ModalArbitroForm = defineAsyncComponent(() => import("./ModalArbitroForm.vue"));
const DesignacionWizard = defineAsyncComponent(() => import("./DesignacionWizard.vue"));
const ModalGestionarArbitros = defineAsyncComponent(() => import("./ModalGestionarArbitros.vue"));
const ModalGestionarArbitrosViejas = defineAsyncComponent(() => import("./ModalGestionarArbitrosViejas.vue"));
const ModalWhatsapp = defineAsyncComponent(() => import("./ModalWhatsapp.vue"));
const ModalVerSuspencion = defineAsyncComponent(() => import("./ModalVerSuspencion.vue"));
const ModalDetalleDesignacion = defineAsyncComponent(() => import("./ModalDetalleDesignacion.vue"));
const ModalCambiarEstado = defineAsyncComponent(() => import("./ModalCambiarEstado.vue"));
const ModalEditDesignacion = defineAsyncComponent(() => import("./ModalEditDesignacion.vue"));
const ModalArbitrosPorDia = defineAsyncComponent(() => import("./ModalArbitrosPorDia.vue"));
const ModalComparativaFinesDeSemana = defineAsyncComponent(() => import("./ModalComparativaFinesDeSemana.vue"));
const ModalArancelesVigentes = defineAsyncComponent(() => import("./ModalArancelesVigentes.vue"));
const ModalSuspenderDesignacion = defineAsyncComponent(() => import("./ModalSuspenderDesignacion.vue"));
const ModalReprogramarDesignacion = defineAsyncComponent(() => import("./ModalReprogramarDesignacion.vue"));
const ModalReemplazarArbitro = defineAsyncComponent(() => import("./ModalReemplazarArbitro.vue"));
const ModalHistorialDesignacion = defineAsyncComponent(() => import("./ModalHistorialDesignacion.vue"));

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
