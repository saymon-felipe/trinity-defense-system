<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue';
import { useAuthStore } from './stores/authStore';

const authStore = useAuthStore();

onMounted(() => {
  // Se houver um token salvo, valida com o Mainframe silenciosamente no background
  if (authStore.token) {
    authStore.fetchCurrentUser();
  }
});
</script>

<style>
#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: var(--bg-dark);
}
</style>