<script setup>

import { ref, onMounted } from 'vue'

const eventosDisponiveis = ref([])
const USUARIO_ID = '2'

async function buscarEventos() {
  try {
    const resposta = await fetch('http://localhost:3000/eventos')
    const dados = await resposta.json()
    eventosDisponiveis.value = dados.filter((evento) => evento.status !== 'cancelado')
  } catch (erro) {
    console.error('Erro ao buscar eventos:', erro)
  }
}

async function inscrever(evento) {
  try {
    const resposta = await fetch('http://localhost:3000/inscricoes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        eventoId: evento.id,
        usuarioId: USUARIO_ID
      })
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.erro)
    }

    alert(
      dados.status === 'confirmado'
        ? 'Inscrição confirmada!'
        : `Sem vagas no momento, você entrou na fila (posição ${dados.posicaoFila})`
    )
    buscarMinhasInscricoes()
  } catch (erro) {
    alert(erro.message)
  }
}

const minhasInscricoes = ref([])

async function buscarMinhasInscricoes() {
  try {
    const resposta = await fetch(`http://localhost:3000/inscricoes?usuarioId=${USUARIO_ID}`)
    const dados = await resposta.json()
    minhasInscricoes.value = dados
  } catch (erro) {
    console.error('Erro ao buscar inscrições:', erro)
  }
}

function jaInscrito(eventoId) {
  return minhasInscricoes.value.some(
    (inscricao) =>
      inscricao.eventoId === eventoId &&
      (inscricao.status === 'confirmado' || inscricao.status === 'aguardando')
  )
}

onMounted(() => {
  buscarEventos()
  buscarMinhasInscricoes()
})

</script>


<template>

<div class="template">
  <div class="cabecalho">

    <h1>Eventos</h1>
    <nav>
      <router-link to="/" class="personaLink">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users-icon lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>
        <p>USUÁRIO</p>
      </router-link>
    </nav>
  </div>

  <div class="lista-eventos">
    <h2>Eventos Disponíveis</h2>
  <div v-for="evento in eventosDisponiveis" :key="evento.id" class="card-evento">
    <h3>{{ evento.titulo }}</h3>
    <p>{{ evento.descricao }}</p>
    <p>Data: {{ evento.dataHora }}</p>
    <p>Local: {{ evento.local }}</p>
    <p>Vagas: {{ evento.vagasDisponiveis }} de {{ evento.vagasTotais }}</p>

    <button v-if="!jaInscrito(evento.id)" @click="inscrever(evento)">
  {{ evento.status === 'lotado' ? 'Entrar na fila' : 'Inscrever-se' }}
</button>
<p v-else class="ja-inscrito">Você já está inscrito neste evento</p>
  </div>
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