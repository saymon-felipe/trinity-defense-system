<template>
  <div class="t-panel settings-content">
    <h3>Unidades de Medida (VESTA)</h3>
    <p class="description">Parâmetros de pesagem e volume para leitura dos sensores e estoque.</p>

    <form @submit.prevent="addUnit" class="t-form-inline">
      <input type="text" v-model="form.symbol" class="t-input" placeholder="Símbolo (ex: kg)" required style="max-width: 150px;" />
      <input type="text" v-model="form.name" class="t-input" placeholder="Nome (ex: Quilogramas)" required />
      <button type="submit" class="t-btn t-btn-primary" :disabled="isLoading">+ Adicionar</button>
    </form>

    <div v-if="error" class="error-msg">{{ error }}</div>

    <div class="units-list">
      <div v-for="unit in units" :key="unit.id" class="unit-item">
        <span class="unit-symbol">[{{ unit.symbol }}]</span>
        <span class="unit-name">{{ unit.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';

const units = ref([]);
const form = ref({ symbol: '', name: '' });
const isLoading = ref(false);
const error = ref('');

const fetchUnits = async () => {
  try {
    const response = await api.get('/vesta/units');
    units.value = response.data.data;
  } catch (err) {
    error.value = 'Falha ao sincronizar unidades.';
  }
};

const addUnit = async () => {
  isLoading.value = true;
  error.value = '';
  try {
    await api.post('/vesta/units', form.value);
    form.value.symbol = '';
    form.value.name = '';
    await fetchUnits();
  } catch (err) {
    error.value = err.response?.data?.message || 'Acesso negado ou erro no registro.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchUnits);
</script>

<style scoped>
.settings-content h3 { font-family: var(--font-mono); color: var(--color-alert); margin-bottom: 5px; }
.description { color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 20px; }
.units-list { display: flex; flex-direction: column; gap: 10px; max-width: 500px; }
.unit-item {
  display: flex; justify-content: flex-start; gap: 20px; align-items: center;
  background: rgba(255,255,255,0.02); padding: 10px 15px; border: 1px solid var(--bg-panel-border);
}
.unit-symbol { font-family: var(--font-mono); color: var(--color-nominal); font-weight: bold;}
.unit-name { font-family: var(--font-sans); color: var(--color-text-main); }
.error-msg { color: var(--color-critical); margin-bottom: 10px; font-family: var(--font-mono); font-size: 0.9rem;}
</style>