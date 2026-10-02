<template>
  <div>
    <div class="topbar">
      <div>
        <div class="topbar-title">Canchas</div>
        <div class="topbar-sub">
          {{ state.canchas.length }} canchas registradas
        </div>
      </div>
      <div class="topbar-actions" style="display: flex; gap: 8px; align-items: center">
        <button
          v-if="canViewAranceles()"
          class="btn"
          @click="openModal('arancelesVigentes')"
          style="border-color: #059669; color: #059669; background: transparent"
          onmouseover="this.style.background = '#e1f5ee'"
          onmouseout="this.style.background = 'transparent'"
        >
          <i class="ti ti-cash" style="font-size: 16px"></i>Aranceles Vigentes
        </button>
        <button
          v-if="canManageCanchas()"
          class="btn primary"
          @click="openModal('addCancha')"
        >
          <i class="ti ti-plus"></i>Nueva cancha
        </button>
      </div>
    </div>

    <div class="content">
      <div v-if="state.canchas.length === 0" class="empty-state">
        <div class="empty-icon">
          <i
            class="ti ti-map-pin"
            style="font-size: 36px; color: var(--color-text-secondary)"
          ></i>
        </div>
        No hay canchas registradas
      </div>
      <div v-else class="grid-2">
        <CanchaCard
          v-for="c in state.canchas"
          :key="c.id"
          :cancha="c"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { state, openModal, canManageCanchas, canViewAranceles } from "../store";
import CanchaCard from "../components/CanchaCard.vue";
</script>

