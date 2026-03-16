<template>
  <div class="settings-wrapper">
    <aside class="settings-sidebar t-panel">
      <h3 class="sidebar-title">PARÂMETROS // TDS</h3>

      <div class="settings-group">
        <span class="group-label">VESTA (LOGÍSTICA)</span>
        <router-link to="/settings/categories" class="settings-link">
          <font-awesome-icon icon="tags" class="link-icon" /> Categorias
        </router-link>
        <router-link to="/settings/units" class="settings-link">
          <font-awesome-icon icon="weight-hanging" class="link-icon" /> Unidades
        </router-link>
      </div>

      <div class="settings-group">
        <span class="group-label">DOME (DEFESA)</span>
        <div class="settings-link disabled">
          <font-awesome-icon icon="shield-halved" class="link-icon" /> Protocolos
        </div>
        <div class="settings-link disabled">
          <font-awesome-icon icon="gear" class="link-icon" /> Calibração SENTRY
        </div>
      </div>

      <div class="settings-group">
        <span class="group-label">AXIOM (REDES)</span>
        <div class="settings-link disabled">
          <font-awesome-icon icon="tower-broadcast" class="link-icon" /> Frequências LoRa
        </div>
        <div class="settings-link disabled">
          <font-awesome-icon icon="user-secret" class="link-icon" /> Chaves P2P
        </div>
      </div>
    </aside>

    <main class="settings-content-area">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<style scoped>
.settings-wrapper {
  display: flex;
  height: 100%;
  padding: 20px;
  gap: 20px;
  overflow: hidden;
}

/* Sidebar Interna de Configurações */
.settings-sidebar {
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding: 20px 0;
}

.sidebar-title {
  font-family: var(--font-mono);
  color: var(--color-text-main);
  font-size: 1.1rem;
  padding: 0 20px;
  margin-bottom: 10px;
  border-bottom: 1px solid var(--bg-panel-border);
  padding-bottom: 15px;
}

.settings-group {
  display: flex;
  flex-direction: column;
}

.group-label {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  color: var(--color-text-muted);
  font-weight: bold;
  padding: 0 20px;
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.settings-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  color: var(--color-text-main);
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  border-left: 3px solid transparent;
  transition: all 0.2s;
  cursor: pointer;
}

.settings-link:hover:not(.disabled) {
  background: rgba(255, 255, 255, 0.02);
  color: var(--color-nominal);
}

.settings-link.router-link-active {
  background: rgba(255, 176, 0, 0.05); /* Amarelo alerta para indicar configuração */
  color: var(--color-alert);
  border-left-color: var(--color-alert);
  font-weight: bold;
}

.settings-link.disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.link-icon {
  width: 16px;
  text-align: center;
}

/* Área de Conteúdo */
.settings-content-area {
  flex: 1;
  overflow-y: auto;
  /* Espaço extra caso o conteúdo da tabela seja grande */
  padding-right: 5px; 
}

/* Transição suave entre as telas de configuração */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsividade: Empilha em telas pequenas */
@media (max-width: 900px) {
  .settings-wrapper {
    flex-direction: column;
  }
  .settings-sidebar {
    width: 100%;
    height: auto;
    max-height: 250px;
  }
}
</style>