<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-5">
    <!-- Total Designaciones -->
    <div
      class="stat-card border-none shadow-md text-white flex flex-col justify-between"
      style="
        background: linear-gradient(135deg, #8b5cf6, #6d28d9);
        padding: 1.25rem;
        min-height: 115px;
        border-radius: 16px;
        position: relative;
        overflow: hidden;
      "
    >
      <div class="flex justify-between items-start z-10">
        <span class="text-purple-100 text-[11px] font-semibold uppercase tracking-wider">
          Total Designaciones
        </span>
        <i class="ti ti-clipboard-check text-purple-200 text-xl"></i>
      </div>
      <div
        class="stat-num text-left z-10 text-white"
        style="font-size: 28px; font-weight: 700; margin-top: 8px"
      >
        {{ totalDesignaciones || 0 }}
      </div>
      <div
        style="
          position: absolute;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          top: -20px;
          right: -20px;
        "
      ></div>
    </div>

    <!-- Partidos Dirigidos -->
    <div
      class="stat-card border-none shadow-md text-white flex flex-col justify-between"
      style="
        background: linear-gradient(135deg, #10b981, #047857);
        padding: 1.25rem;
        min-height: 115px;
        border-radius: 16px;
        position: relative;
        overflow: hidden;
      "
    >
      <div class="flex justify-between items-start z-10">
        <span class="text-emerald-100 text-[11px] font-semibold uppercase tracking-wider">
          Partidos Dirigidos
        </span>
        <i class="ti ti-ball-football text-emerald-200 text-xl"></i>
      </div>
      <div
        class="stat-num text-left z-10 text-white"
        style="font-size: 28px; font-weight: 700; margin-top: 8px"
      >
        {{ totalPartidosDirigidos || 0 }}
      </div>
      <div
        style="
          position: absolute;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          top: -20px;
          right: -20px;
        "
      ></div>
    </div>

    <!-- Total Monto Percibido (si está disponible) -->
    <div
      class="stat-card border-none shadow-md text-white flex flex-col justify-between"
      style="
        background: linear-gradient(135deg, #0284c7, #0369a1);
        padding: 1.25rem;
        min-height: 115px;
        border-radius: 16px;
        position: relative;
        overflow: hidden;
      "
    >
      <div class="flex justify-between items-start z-10">
        <span class="text-sky-100 text-[11px] font-semibold uppercase tracking-wider">
          Monto Percibido
        </span>
        <i class="ti ti-currency-dollar text-sky-200 text-xl"></i>
      </div>
      <div
        class="stat-num text-left z-10 text-white"
        style="font-size: 24px; font-weight: 700; margin-top: 8px"
      >
        {{ formatMonto(totalMontoPercibido) }}
      </div>
      <div
        style="
          position: absolute;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          top: -20px;
          right: -20px;
        "
      ></div>
    </div>

    <!-- Promedio Partidos por Designación -->
    <div
      class="stat-card border border-slate-100 shadow-sm bg-white flex flex-col justify-between rounded-2xl"
      style="padding: 1.25rem; min-height: 115px"
    >
      <div class="flex justify-between items-start">
        <span class="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
          Prom. Part./Desig.
        </span>
        <i class="ti ti-gauge text-slate-400 text-lg"></i>
      </div>
      <div
        class="stat-num text-slate-800 text-left"
        style="font-size: 28px; font-weight: 700; margin-top: 8px"
      >
        {{ promedioPartidos }}
      </div>
    </div>

    <!-- Canchas Distintas -->
    <div
      class="stat-card border border-slate-100 shadow-sm bg-white flex flex-col justify-between rounded-2xl"
      style="padding: 1.25rem; min-height: 115px"
    >
      <div class="flex justify-between items-start">
        <span class="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
          Canchas Distintas
        </span>
        <i class="ti ti-map-pin text-amber-500 text-lg"></i>
      </div>
      <div
        class="stat-num text-slate-800 text-left"
        style="font-size: 28px; font-weight: 700; margin-top: 8px"
      >
        {{ totalCanchasDistintas || 0 }}
      </div>
    </div>

    <!-- Efectividad / Cancha Frecuente -->
    <div
      class="stat-card border border-slate-100 shadow-sm bg-white flex flex-col justify-between rounded-2xl"
      style="padding: 1.25rem; min-height: 115px"
    >
      <div class="flex justify-between items-start">
        <span class="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
          Cancha + Frecuente
        </span>
        <i class="ti ti-award text-emerald-600 text-lg"></i>
      </div>
      <div class="text-left mt-2 min-w-0">
        <div
          v-if="canchaMasFrecuente"
          class="font-bold text-slate-800 text-sm truncate"
          :title="canchaMasFrecuente.nombreCancha"
        >
          {{ canchaMasFrecuente.nombreCancha }}
        </div>
        <div v-if="canchaMasFrecuente" class="text-[11px] text-emerald-700 font-semibold mt-0.5">
          {{ canchaMasFrecuente.totalDesignaciones }} desig. ({{ canchaMasFrecuente.totalPartidos }} part.)
        </div>
        <div v-else class="text-slate-400 text-xs italic">
          Sin registros
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  totalDesignaciones: {
    type: Number,
    default: 0,
  },
  totalPartidosDirigidos: {
    type: Number,
    default: 0,
  },
  totalMontoPercibido: {
    type: [Number, String, Object],
    default: null,
  },
  promedioPartidos: {
    type: [String, Number],
    default: "0.0",
  },
  porcentajeCumplimiento: {
    type: [String, Number],
    default: 0,
  },
  totalCanchasDistintas: {
    type: Number,
    default: 0,
  },
  canchaMasFrecuente: {
    type: Object,
    default: null,
  },
});

const formatMonto = (val) => {
  if (val === null || val === undefined) return "$ 0";
  const num = Number(val);
  if (isNaN(num)) return `$ ${val}`;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(num);
};
</script>
