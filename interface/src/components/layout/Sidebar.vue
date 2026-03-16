<template>
  <aside class="tactical-sidebar" :class="{ 'collapsed': isCollapsed }">
    <div class="sidebar-header">
      <font-awesome-icon icon="server" class="core-icon" />
      <span class="core-text">CORE SYSTEMS</span>
      <button @click="toggleSidebar" class="btn-toggle-mobile">X</button>
    </div>

    <nav class="sidebar-nav">
      <router-link to="/dashboard" class="nav-item">
        <font-awesome-icon icon="shield-halved" class="nav-icon" />
        <span class="nav-text">STATUS CENTRAL</span>
      </router-link>

      <div v-if="accessLevel >= 2" class="nav-group">
        <div class="group-title">VESTA (LOGÍSTICA)</div>
        <router-link to="/vesta/inventory" class="nav-item">
          <font-awesome-icon icon="box-open" class="nav-icon" />
          <span class="nav-text">ESTOQUE ATIVO</span>
        </router-link>
      </div>

      <div v-if="accessLevel >= 3" class="nav-group">
        <div class="group-title">SISTEMAS AVANÇADOS</div>
        <router-link to="/axiom" class="nav-item disabled">
          <font-awesome-icon icon="tower-broadcast" class="nav-icon" />
          <span class="nav-text">AXIOM (REDES)</span>
        </router-link>
        <router-link to="/dome" class="nav-item disabled">
          <font-awesome-icon icon="hand-fist" class="nav-icon" />
          <span class="nav-text">DOME (DEFESA)</span>
        </router-link>
      </div>
    </nav>

    <div class="sidebar-footer">
      <router-link v-if="accessLevel >= 3" to="/settings" class="nav-item settings-link">
        <font-awesome-icon icon="gear" class="nav-icon" />
        <span class="nav-text">CONFIGURAÇÕES</span>
      </router-link>
      <button @click="handleLogout" class="nav-item logout-btn">
        <font-awesome-icon icon="sign-out-alt" class="nav-icon" />
        <span class="nav-text">DESCONECTAR</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const accessLevel = computed(() => authStore.getAccessLevel);
const isCollapsed = ref(false); // Para responsividade mobile no futuro

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value;
}
</script>

<style scoped>
.tactical-sidebar {
  width: 260px;
  background-color: var(--bg-panel);
  border-right: 1px solid var(--bg-panel-border);
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: width 0.3s ease;
  z-index: 5;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 12px;
  border-bottom: 1px solid var(--bg-panel-border);
  color: var(--color-text-muted);
}

.core-icon { font-size: 1.1rem; }
.core-text { font-family: var(--font-mono); font-weight: bold; font-size: 0.9rem; letter-spacing: 1px; }

.btn-toggle-mobile { display: none; } /* Escondido no desktop */

.sidebar-nav {
  flex: 1;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow-y: auto;
}

.nav-group { margin-top: 15px; }
.group-title {
  font-family: var(--font-sans);
  font-size: 0.7rem;
  color: var(--color-text-muted);
  padding: 0 20px 5px 20px;
  font-weight: bold;
  letter-spacing: 1px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 20px;
  text-decoration: none;
  color: var(--color-text-main);
  font-family: var(--font-sans);
  font-size: 0.9rem;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.02);
  color: var(--color-nominal);
}

.nav-item.router-link-active {
  background-color: rgba(0, 255, 65, 0.03);
  color: var(--color-nominal);
  border-left-color: var(--color-nominal);
  font-weight: bold;
}

.nav-item.disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

.nav-icon { width: 18px; text-align: center; font-size: 1rem; }

.sidebar-footer {
  border-top: 1px solid var(--bg-panel-border);
  padding: 10px 0;
}

.logout-btn {
  width: 100%;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--color-critical);
}
.logout-btn:hover { background-color: rgba(255, 0, 60, 0.05); color: var(--color-critical); }

.settings-link { color: var(--color-alert); }
.settings-link:hover { background-color: rgba(255, 176, 0, 0.05); color: var(--color-alert); }

/* Responsividade Mobile */
@media (max-width: 768px) {
  .tactical-sidebar {
    position: absolute;
    left: -260px; /* Escondido */
  }
  .tactical-sidebar.collapsed {
    left: 0; /* Visível */
    width: 100%;
  }
  .btn-toggle-mobile { display: block; background: transparent; color: white; border: none; font-size: 1.2rem; margin-left: auto;}
}
</style>