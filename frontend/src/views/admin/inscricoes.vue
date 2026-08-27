<template>

<div class="template">
  <div class="cabecalho">

    <h1>Inscrições</h1>
    <nav>
      <router-link to="/" class="personaLink">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users-icon lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>
        <p>ADMIN</p>
      </router-link>
    </nav>
  </div>

</div>
</template>

<style scoped>


.template {
  width: 100%;
  background-color: #f4f7f3;
  display: flex;
  flex-direction: column;
}

.cabecalho {
  font-family: "Inter", sans-serif;
  height: 80px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background-color: #f4f7f3;
  border-bottom: 1px solid #00000041;
  h1{
    
    font-size: 40px;
    font-weight: 500;
  }
}

.personaLink {
  padding: 10px;
  padding-inline: 20px;
  border-radius: 50px;
  background-color:#fb9300;
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #000;
}

</style>