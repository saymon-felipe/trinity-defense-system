<template>
  <div class="t-panel settings-content">
    <h3>Estrutura de Categorias (VESTA)</h3>
    <p class="description">Defina a organização lógica dos insumos.</p>

    <form @submit.prevent="addCategory" class="t-form-inline">
      <input type="text" v-model="form.name" class="t-input" placeholder="Nova Categoria" required />
      <input type="text" v-model="form.description" class="t-input" placeholder="Descrição (Opcional)" />
      <button type="submit" class="t-btn t-btn-primary" :disabled="isLoading">+ Adicionar</button>
    </form>

    <div v-if="error" class="error-msg">{{ error }}</div>

    <div class="categories-list">
      <div v-for="cat in categories" :key="cat.id" class="category-item">
        <span class="cat-name">{{ cat.name }}</span>
        <span class="cat-desc">{{ cat.description }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';

const categories = ref([]);
const form = ref({ name: '', description: '' });
const isLoading = ref(false);
const error = ref('');

const fetchCategories = async () => {
  try {
    const response = await api.get('/vesta/categories');
    categories.value = response.data.data;
  } catch (err) {
    error.value = 'Falha ao sincronizar categorias.';
  }
};

const addCategory = async () => {
  isLoading.value = true;
  error.value = '';
  try {
    await api.post('/vesta/categories', form.value);
    form.value.name = '';
    form.value.description = '';
    await fetchCategories();
  } catch (err) {
    error.value = err.response?.data?.message || 'Acesso negado ou erro no registro.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchCategories);
</script>

<style scoped>
.settings-content h3 { font-family: var(--font-mono); color: var(--color-alert); margin-bottom: 5px; }
.description { color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 20px; }
.categories-list { display: flex; flex-direction: column; gap: 10px; max-width: 600px; }
.category-item {
  display: flex; justify-content: space-between; align-items: center;
  background: rgba(255,255,255,0.02); padding: 10px 15px; border: 1px solid var(--bg-panel-border);
}
.cat-name { font-family: var(--font-mono); color: var(--color-text-main); font-weight: bold;}
.cat-desc { font-family: var(--font-sans); color: var(--color-text-muted); font-size: 0.8rem;}
.error-msg { color: var(--color-critical); margin-bottom: 10px; font-family: var(--font-mono); font-size: 0.9rem;}
</style>