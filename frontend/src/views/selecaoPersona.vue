<script setup></script>

<template>
  <div class="template">
    <div class="card">
      <div class="cardTexto">
        <h1>Seleção de Persona</h1>
        <p>Selecione a forma que voce deseja acessar nosso sistema</p>
      </div>
      <div class="SelecaoPersona">
        <router-link to="/admin/criar-eventos" class="BotaoAdmin">ADMIN</router-link>
        <router-link to="/usuario/home" class="BotaoParticipante">USUÁRIO</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.template {
  background-color: #f4f7f3;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
}

.card {
  width: 100%;
  padding: 20px;
}
.cardTexto {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  h1 {
    font-family: "Iosevka Charon Mono", monospace;
    font-size: 4rem;
    font-weight: 200;
  }
  p {
    font-family: "Inter", sans-serif;
    font-size: 1.5rem;
    margin-top: 20px;
  }
}

.SelecaoPersona {
  margin-inline: 50px;
  display: flex;
  justify-content: center;
  margin-top: 20px;
  gap: 50px;
  .BotaoAdmin,
  .BotaoParticipante {
    font-family: "Inter", sans-serif;
    width: 170px;
    height: 55px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #fb9300;
    color: #fff;
    text-decoration: none;
    border-radius: 100px;
    font-size: 1.15rem;
  }
}

.BotaoAdmin:hover,
.BotaoParticipante:hover {
  transition: all 0.4s ease;
  background-color: #db8402;
  transform: scale(1.05);
}
</style>
