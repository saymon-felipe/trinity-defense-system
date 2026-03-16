import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

// 1. Importação do Layout Mestre (Onde o Dashboard é chamado)
import DashboardLayout from '../views/Dashboard.vue';

// 2. Importação das Views Base
import Login from '../views/Login.vue';
import StatusCentral from '../views/StatusCentral.vue';

// 3. Importação das Views VESTA
import VestaInventory from '../views/vesta/Inventory.vue';

// 4. Importação das Views de Configuração
import SettingsLayout from '../views/settings/SettingsLayout.vue';
import SettingsCategories from '../views/settings/Categories.vue';
import SettingsUnits from '../views/settings/Units.vue';

const routes = [
  { 
    path: '/login', 
    name: 'Login', 
    component: Login, 
    meta: { requiresAuth: false } 
  },
  { 
    path: '/', 
    redirect: '/dashboard' 
  },
  {
    path: '/dashboard',
    name: 'DashboardRoot',
    component: DashboardLayout, // É AQUI QUE O DASHBOARD.VUE É CHAMADO
    meta: { requiresAuth: true },
    children: [
      { 
        path: '', 
        name: 'StatusCentral', 
        component: StatusCentral 
      },
      { 
        path: '/vesta/inventory', 
        name: 'VestaInventory', 
        component: VestaInventory,
        meta: { minLevel: 2 }
      },
      {
        path: '/settings',
        component: SettingsLayout,
        meta: { minLevel: 3 },
        children: [
          { path: '', redirect: '/settings/categories' },
          { path: 'categories', name: 'SettingsCategories', component: SettingsCategories },
          { path: 'units', name: 'SettingsUnits', component: SettingsUnits }
        ]
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guardião Tático
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const userLevel = authStore.getAccessLevel;

  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/login');
  }
  
  if (to.name === 'Login' && isAuthenticated) {
    return next('/dashboard');
  }

  if (to.meta.minLevel && userLevel < to.meta.minLevel) {
    console.warn(`[AMADEUS] Bloqueio tático. Nível ${to.meta.minLevel} exigido. Operador nível ${userLevel}.`);
    return next('/dashboard');
  }

  next();
});

export default router;