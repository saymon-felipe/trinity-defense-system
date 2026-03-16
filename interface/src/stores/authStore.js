import { defineStore } from 'pinia';
import api from '../api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('trinity_user')) || null,
    token: localStorage.getItem('trinity_token') || null,
    authError: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    getAccessLevel: (state) => state.user ? state.user.access_level : 0
  },

  actions: {
    async login(username, password) {
      this.authError = null;
      try {
        const response = await api.post('/auth/login', { username, password });
        const result = response.data;

        this.token = result.data.token;
        this.user = result.data.user;

        localStorage.setItem('trinity_token', this.token);
        localStorage.setItem('trinity_user', JSON.stringify(this.user));

        return true;
      } catch (error) {
        this.authError = error.response?.data?.message || 'Falha na comunicação com o Mainframe.';
        return false;
      }
    },

    // NOVA FUNÇÃO: Busca os dados reais do servidor validados pelo Token
    async fetchCurrentUser() {
      if (!this.token) return false;
      
      try {
        const response = await api.get('/auth/me');
        this.user = response.data.data;
        
        // Atualiza o cache local com os dados frescos do banco
        localStorage.setItem('trinity_user', JSON.stringify(this.user));
        return true;
      } catch (error) {
        console.warn('[AMADEUS] Token expirado ou corrompido. Desconectando.');
        this.logout();
        return false;
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      this.authError = null;
      localStorage.removeItem('trinity_token');
      localStorage.removeItem('trinity_user');
      
      // Força o recarregamento da página para limpar estados de componentes
      window.location.href = '/login';
    }
  }
});