<script setup>
import SidebarUsuario from '../components/sidebarUsuario.vue'
</script>


<template>
  <div class="disposicao">
    <SidebarUsuario />
    <router-view />
  </div>
</template>

<style scoped>

.disposicao{
  width: 100%;
  display: flex;
  flex-direction: row;
}

</style>