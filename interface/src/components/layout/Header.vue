<template>
  <header class="tactical-header">
    <div class="brand">
      <font-awesome-icon icon="shield-halved" class="brand-icon" />
      <h1>AMADEUS <span>MAINFRAME</span></h1>
    </div>
    
    <div class="system-status">
      <span class="status-indicator nominal"></span>
      <span class="status-text">TDS OPERACIONAL</span>
    </div>

    <div class="user-panel">
      <span class="username">OP: {{ authStore.user?.username.toUpperCase() || 'DESCONHECIDO' }}</span>
      <span class="access-level" :class="'lvl-' + accessLevel">LVL: {{ accessLevel }}</span>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../stores/authStore';

const authStore = useAuthStore();
const accessLevel = computed(() => authStore.getAccessLevel);
</script>

<style scoped>
.tactical-header {
  height: 60px;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--bg-panel-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.brand { display: flex; align-items: center; gap: 10px; }
.brand-icon { color: var(--color-nominal); font-size: 1.5rem; }
.brand h1 { font-family: var(--font-mono); font-size: 1.2rem; color: var(--color-text-main); letter-spacing: 2px; }
.brand h1 span { color: var(--color-text-muted); }

.system-status {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 255, 65, 0.05);
  padding: 5px 15px;
  border: 1px solid rgba(0, 255, 65, 0.2);
  border-radius: 4px;
}

.status-indicator {
  width: 10px; height: 10px;
  background-color: var(--color-nominal);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--color-nominal);
  animation: pulse 2s infinite;
}

.status-text { font-family: var(--font-mono); font-size: 0.9rem; color: var(--color-nominal); font-weight: bold; }

.user-panel { display: flex; align-items: center; gap: 15px; font-family: var(--font-mono); font-size: 0.9rem; }
.username { color: var(--color-alert); font-weight: bold; }

.access-level { border: 1px solid; padding: 2px 6px; border-radius: 3px; font-weight: bold; }
.lvl-1 { color: var(--color-text-muted); border-color: var(--color-text-muted); }
.lvl-2 { color: var(--color-nominal); border-color: var(--color-nominal); }
.lvl-3 { color: var(--color-critical); border-color: var(--color-critical); }

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.4; }
  100% { opacity: 1; }
}
</style>