<script setup>
import { ref, onMounted } from 'vue'


const titulo = ref('')
const descricao = ref('')
const dataHora = ref('')
const local = ref('')
const vagasTotais = ref(1)

const eventosAtivos = ref([])
const eventosCancelados = ref([])

const eventoEditando = ref(null)
const tituloEdicao = ref('')
const descricaoEdicao = ref('')
const dataHoraEdicao = ref('')
const localEdicao = ref('')
const vagasTotaisEdicao = ref(1)


async function criarEvento() {
  try {
    const resposta = await fetch('http://localhost:3000/eventos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        titulo: titulo.value,
        descricao: descricao.value,
        dataHora: dataHora.value,
        local: local.value,
        vagasTotais: Number(vagasTotais.value),
        criadoPor: '1'
      })
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao criar evento.')
    }

    alert('Evento criado com sucesso!')

    titulo.value = ''
    descricao.value = ''
    dataHora.value = ''
    local.value = ''
    vagasTotais.value = 1
  } catch (erro) {
    alert(erro.message)
  }
}


async function cancelarEvento(evento) {
  try {
    const resposta = await fetch(`http://localhost:3000/eventos/${evento.id}`, {
      method: 'DELETE'
    })

    const dados = await resposta.json()

    if (dados.precisaConfirmacao) {
      const justificativa = prompt(dados.mensagem + '\n\nDigite uma justificativa para confirmar:')

      if (justificativa === null || justificativa.trim() === '') {
        return
      }

      const respostaConfirmada = await fetch(`http://localhost:3000/eventos/${evento.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          confirmado: true,
          justificativa: justificativa
        })
      })

      if (!respostaConfirmada.ok) {
        const erroDados = await respostaConfirmada.json()
        throw new Error(erroDados.erro)
      }
    } else if (!resposta.ok) {
      throw new Error(dados.erro)
    }

    alert('Evento cancelado com sucesso!')
    buscarMeusEventos()
  } catch (erro) {
    alert(erro.message)
  }
}

function editarEvento(evento) {
  eventoEditando.value = evento.id
  tituloEdicao.value = evento.titulo
  descricaoEdicao.value = evento.descricao
  dataHoraEdicao.value = evento.dataHora
  localEdicao.value = evento.local
  vagasTotaisEdicao.value = evento.vagasTotais
}

async function salvarEdicao(id) {
  try {
    const resposta = await fetch(`http://localhost:3000/eventos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        titulo: tituloEdicao.value,
        descricao: descricaoEdicao.value,
        dataHora: dataHoraEdicao.value,
        local: localEdicao.value,
        vagasTotais: Number(vagasTotaisEdicao.value)
      })
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.erro)
    }

    alert('Evento atualizado com sucesso!')
    eventoEditando.value = null
    buscarMeusEventos()
  } catch (erro) {
    alert(erro.message)
  }
}

function cancelarEdicao() {
  eventoEditando.value = null
}


async function buscarMeusEventos() {
  try {
    const resposta = await fetch('http://localhost:3000/eventos')
    const dados = await resposta.json()
    const doAdmin = dados.filter((evento) => evento.criadoPor === '1')

    eventosAtivos.value = doAdmin.filter((evento) => evento.status !== 'cancelado')
    eventosCancelados.value = doAdmin.filter((evento) => evento.status === 'cancelado')
  } catch (erro) {
    console.error('Erro ao buscar eventos:', erro)
  }
}



onMounted(() => {
  buscarMeusEventos()
})
</script>

<template>

<div class="template">
  <div class="cabecalho">
    <h1>Criar Eventos</h1>
    <nav>
      <router-link to="/" class="personaLink">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users-icon lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>
        <p>ADMIN</p>
      </router-link>
    </nav>
  </div>



  <div class="formulario">
      <form class="form-criar-evento">
    <label>
      Título
      <input v-model="titulo" type="text" required />
    </label>

    <label>
      Descrição
      <textarea v-model="descricao" required></textarea>
    </label>

    <label>
      Data e hora
      <input v-model="dataHora" type="datetime-local" required />
    </label>

    <label>
      Local
      <input v-model="local" type="text" required />
    </label>

    <label>
      Quantidade de vagas
      <input v-model="vagasTotais" type="number" min="1" required />
    </label>

    <button type="submit" @click="criarEvento">Criar Evento</button>
  </form>
  </div>



  <div class="meus-eventos">

  <div class="eventos-ativos">  
  <h2>Meus Eventos</h2>

  <div v-for="evento in eventosAtivos" :key="evento.id" class="card-evento">
    <h3>{{ evento.titulo }}</h3>
    <p>{{ evento.descricao }}</p>
    <p>Data: {{ evento.dataHora }}</p>
    <p>Local: {{ evento.local }}</p>
    <p>Vagas: {{ evento.vagasDisponiveis }} de {{ evento.vagasTotais }}</p>
    <p>Status: {{ evento.status }}</p>

    <button @click="editarEvento(evento)">Editar</button>
    <button @click="cancelarEvento(evento)">Cancelar Evento</button>

    <div v-if="eventoEditando === evento.id" class="form-edicao">
    <label>
        Título
        <input v-model="tituloEdicao" type="text" required />
      </label>

      <label>
        Descrição
        <textarea v-model="descricaoEdicao" required></textarea>
      </label>

      <label>
        Data e hora
        <input v-model="dataHoraEdicao" type="datetime-local" required />
      </label>

      <label>
        Local
        <input v-model="localEdicao" type="text" required />
      </label>

      <label>
        Quantidade de vagas
        <input v-model="vagasTotaisEdicao" type="number" min="1" required />
      </label>

      <div class="botoes-editar-cancelar">
      <button @click="salvarEdicao(evento.id)">Salvar</button>
      <button @click="cancelarEdicao">Cancelar</button>
      </div>  
    </div>
  </div>
  </div>

  <div class="eventos-cancelados">
  <h2>Eventos Cancelados</h2>

  <div v-for="evento in eventosCancelados" :key="evento.id" class="card-evento">
    <h3>{{ evento.titulo }}</h3>
    <p>{{ evento.descricao }}</p>
    <p>Data: {{ evento.dataHora }}</p>
    <p>Local: {{ evento.local }}</p>
    <p>Vagas: {{ evento.vagasDisponiveis }} de {{ evento.vagasTotais }}</p>
    <p>Status: {{ evento.status }}</p>
  </div>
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