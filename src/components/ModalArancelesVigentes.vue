<template>
  <div
    class="modal-content animate-fade-in"
    style="max-width: 720px; width: 100%"
  >
    <!-- Cabecera del Modal -->
    <div
      style="
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 1px solid var(--color-border-tertiary);
        padding-bottom: 1rem;
        margin-bottom: 1rem;
      "
    >
      <div>
        <h3
          style="
            font-size: 16px;
            font-weight: 600;
            color: var(--color-text-primary);
            display: flex;
            align-items: center;
            gap: 6px;
          "
        >
          <i class="ti ti-cash" style="color: #059669; font-size: 20px"></i>
          Aranceles Vigentes por Cancha
        </h3>
        <p
          style="
            font-size: 12px;
            color: var(--color-text-secondary);
            margin-top: 4px;
          "
        >
          Consulta de valores y montos arancelarios actualmente en vigor.
        </p>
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

    <!-- Buscador / Filtro -->
    <div style="margin-bottom: 1rem; position: relative">
      <span
        style="
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-secondary);
          pointer-events: none;
        "
      >
        <i class="ti ti-search" style="font-size: 16px"></i>
      </span>
      <input
        v-model="filtro"
        type="text"
        placeholder="Buscar por cancha, categoría o detalle..."
        class="form-input"
        style="
          padding-left: 34px;
          height: 38px;
          width: 100%;
          border-radius: 8px;
        "
      />
    </div>

    <!-- Estado: Cargando -->
    <div
      v-if="loading"
      style="
        text-align: center;
        padding: 2.5rem 1rem;
        color: var(--color-text-secondary);
        font-size: 13px;
      "
    >
      <i
        class="ti ti-loader"
        style="
          font-size: 24px;
          animation: spin 1s linear infinite;
          display: inline-block;
          margin-bottom: 8px;
          color: #059669;
        "
      ></i>
      <div>Cargando aranceles vigentes...</div>
    </div>

    <!-- Estado: Error -->
    <div
      v-else-if="error"
      class="alert alert-red"
      style="
        background: #fcebeb;
        color: #a32d2d;
        border: 0.5px solid #f5c2c2;
        padding: 14px;
        font-size: 12px;
        margin-bottom: 1rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-radius: 8px;
      "
    >
      <div style="display: flex; align-items: center; gap: 8px">
        <i class="ti ti-alert-circle" style="font-size: 18px"></i>
        <span>{{ error }}</span>
      </div>
      <button
        @click="cargarAranceles"
        class="btn"
        style="
          background: #dc2626;
          color: white;
          border: none;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
        "
      >
        Reintentar
      </button>
    </div>

    <!-- Estado: Vacío -->
    <div
      v-else-if="arancelesFiltrados.length === 0"
      style="
        background: var(--color-background-secondary);
        border: 1px dashed var(--color-border-primary);
        border-radius: 8px;
        padding: 2.5rem 1rem;
        text-align: center;
        color: var(--color-text-secondary);
        font-size: 13px;
        margin-bottom: 1rem;
      "
    >
      <i
        class="ti ti-receipt-off"
        style="
          font-size: 32px;
          display: block;
          margin-bottom: 8px;
          opacity: 0.6;
        "
      ></i>
      No se encontraron aranceles vigentes que coincidan con la búsqueda.
    </div>

    <!-- Estado: Tabla con Datos -->
    <div
      v-else
      style="
        max-height: 400px;
        overflow-y: auto;
        border: 1px solid var(--color-border-tertiary);
        border-radius: 8px;
        margin-bottom: 1rem;
      "
    >
      <table style="width: 100%; border-collapse: collapse; font-size: 12px">
        <thead>
          <tr
            style="
              background: var(--color-background-secondary);
              border-bottom: 1px solid var(--color-border-tertiary);
              text-align: left;
              color: var(--color-text-secondary);
              position: sticky;
              top: 0;
              z-index: 1;
            "
          >
            <th style="padding: 10px 12px">Cancha</th>
            <th style="padding: 10px 12px">Categoría / Tipo</th>
            <th style="padding: 10px 12px; text-align: right">Monto Vigente</th>
            <th style="padding: 10px 12px">Detalle / Notas</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, idx) in arancelesFiltrados"
            :key="item.id || item.idArancel || idx"
            style="
              border-bottom: 1px solid var(--color-border-tertiary);
              transition: background 0.15s;
            "
            onmouseover="
              this.style.background = 'var(--color-background-secondary)'
            "
            onmouseout="this.style.background = 'transparent'"
          >
            <!-- Cancha -->
            <td style="padding: 10px 12px">
              <div style="font-weight: 600; color: var(--color-text-primary)">
                {{ getCanchaNombre(item) }}
              </div>
              <div
                v-if="getCanchaCiudad(item)"
                style="font-size: 11px; color: var(--color-text-secondary)"
              >
                {{ getCanchaCiudad(item) }}
              </div>
            </td>

            <!-- Categoría -->
            <td style="padding: 10px 12px">
              <span
                class="badge badge-gray"
                style="font-size: 10px; padding: 2px 6px"
              >
                {{ item.categoria || item.tipo || "General" }}
              </span>
            </td>

            <!-- Monto -->
            <td style="padding: 10px 12px; text-align: right">
              <span style="font-weight: 700; color: #047857; font-size: 13px">
                {{ formatMoney(item.montoTotal || item.valor || item.arancel) }}
              </span>
            </td>

            <!-- Detalle -->
            <td style="padding: 10px 12px; color: var(--color-text-secondary)">
              {{ item.detalle || item.observacion || item.descripcion || "—" }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pie del Modal -->
    <div
      class="modal-footer"
      style="
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid var(--color-border-tertiary);
        padding-top: 0.75rem;
      "
    >
      <div style="font-size: 11px; color: var(--color-text-secondary)">
        Total registros: <strong>{{ arancelesFiltrados.length }}</strong>
      </div>
      <button
        @click="closeModal"
        class="btn primary"
        style="padding: 6px 16px; font-size: 12px"
      >
        Cerrar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { closeModal } from "../store";
import arancelService from "../services/arancelService";

const aranceles = ref([]);
const loading = ref(false);
const error = ref("");
const filtro = ref("");

const formatMoney = (val) => {
  if (val === undefined || val === null || isNaN(Number(val))) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(Number(val));
};

const getCanchaNombre = (item) => {
  if (item.cancha?.nombreCancha) return item.cancha.nombreCancha;
  if (item.cancha?.nombre) return item.cancha.nombre;
  if (item.nombreCancha) return item.nombreCancha;
  if (item.cancha)
    return typeof item.cancha === "string" ? item.cancha : "Cancha";
  return `Cancha #${item.idCancha || item.canchaId || "—"}`;
};

const getCanchaCiudad = (item) => {
  return item.cancha?.ciudad || item.ciudad || "";
};

const cargarAranceles = async () => {
  loading.value = true;
  error.value = "";
  try {
    const res = await arancelService.getArancelesVigentes();
    const data = Array.isArray(res) ? res : res?.data || [];
    aranceles.value = data;
  } catch (err) {
    console.error("Error al cargar aranceles vigentes:", err);
    error.value = "No se pudieron obtener los aranceles vigentes del servidor.";
  } finally {
    loading.value = false;
  }
};

const arancelesFiltrados = computed(() => {
  if (!filtro.value.trim()) return aranceles.value;
  const q = filtro.value.toLowerCase().trim();
  return aranceles.value.filter((item) => {
    const cancha = getCanchaNombre(item).toLowerCase();
    const ciudad = getCanchaCiudad(item).toLowerCase();
    const cat = (item.categoria || item.tipo || "").toLowerCase();
    const det = (
      item.detalle ||
      item.observacion ||
      item.descripcion ||
      ""
    ).toLowerCase();
    return (
      cancha.includes(q) ||
      ciudad.includes(q) ||
      cat.includes(q) ||
      det.includes(q)
    );
  });
});

onMounted(() => {
  cargarAranceles();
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
