<template>
  <div class="mainframe-layout">
    <Header />
    
    <div class="main-body">
      <Sidebar />
      
      <main class="tactical-viewport">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import Header from '../components/layout/Header.vue';
import Sidebar from '../components/layout/Sidebar.vue';
</script>

<style scoped>
.mainframe-layout { display: flex; flex-direction: column; height: 100vh; width: 100vw; overflow: hidden; }
.main-body { display: flex; flex: 1; height: calc(100vh - 60px); overflow: hidden; }
.tactical-viewport { flex: 1; background: radial-gradient(circle at center, #0a0a0a 0%, #000000 100%); overflow-y: auto; position: relative; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>