<template>
  <div class="page-container">
    <header class="page-header">
      <h2>STATUS CENTRAL // AMADEUS</h2>
    </header>
    
    <div class="content-viewport">
      <div class="t-panel operator-panel">
        <div class="panel-header">
          <font-awesome-icon icon="user-secret" class="operator-icon" />
          <h3>CREDENCIAL DO OPERADOR (Sincronizado via /me)</h3>
        </div>
        
        <div v-if="authStore.user" class="operator-details">
          <div class="detail-row">
            <span class="label">ID DE REGISTRO:</span>
            <span class="value">#{{ authStore.user.id }}</span>
          </div>
          <div class="detail-row">
            <span class="label">CODENOME:</span>
            <span class="value highlight">{{ authStore.user.username.toUpperCase() }}</span>
          </div>
          <div class="detail-row">
            <span class="label">PATENTE TÁTICA:</span>
            <span class="value">{{ authStore.user.role }}</span>
          </div>
          <div class="detail-row">
            <span class="label">NÍVEL DE ACESSO:</span>
            <span class="value level-badge" :class="'lvl-' + authStore.user.access_level">
              NÍVEL {{ authStore.user.access_level }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/authStore';

const authStore = useAuthStore();
</script>

<style scoped>
.operator-panel {
  max-width: 500px;
  border-left: 3px solid var(--color-nominal);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 10px;
}

.operator-icon {
  font-size: 1.5rem;
  color: var(--color-nominal);
}

.panel-header h3 {
  font-family: var(--font-mono);
  color: var(--color-text-muted);
  font-size: 1rem;
}

.operator-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-family: var(--font-mono);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.2);
  padding: 8px 12px;
  border: 1px solid var(--bg-panel-border);
}

.label {
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.value {
  color: var(--color-text-main);
  font-weight: bold;
}

.highlight {
  color: var(--color-alert);
}

.level-badge {
  padding: 3px 8px;
  border-radius: 3px;
  border: 1px solid;
  font-size: 0.8rem;
}

.lvl-1 { color: var(--color-text-muted); border-color: var(--color-text-muted); }
.lvl-2 { color: var(--color-nominal); border-color: var(--color-nominal); }
.lvl-3 { color: var(--color-critical); border-color: var(--color-critical); }
</style>