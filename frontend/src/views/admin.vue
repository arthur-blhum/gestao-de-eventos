<script setup>
import SidebarAdmin from '../components/sidebarAdmin.vue' 
</script>

<template>

  <div class="disposicao">
    <SidebarAdmin />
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

