const fs = require('fs')
const path = require('path')

const CAMINHO_INSCRICOES = path.join(__dirname, '..', 'data', 'inscricoes.json')
const CAMINHO_EVENTOS = path.join(__dirname, '..', 'data', 'eventos.json')

function lerInscricoes() {
  const conteudo = fs.readFileSync(CAMINHO_INSCRICOES, 'utf-8')
  return JSON.parse(conteudo)
}

function salvarInscricoes(inscricoes) {
  fs.writeFileSync(CAMINHO_INSCRICOES, JSON.stringify(inscricoes, null, 2))
}

function lerEventos() {
  const conteudo = fs.readFileSync(CAMINHO_EVENTOS, 'utf-8')
  return JSON.parse(conteudo)
}

function criarInscricao(dados) {
  const { eventoId, usuarioId } = dados

  const eventos = lerEventos()
  const evento = eventos.find((e) => e.id === eventoId)

  if (!evento) {
    throw new Error('Evento não encontrado.')
  }

  // RN09: só pode se inscrever em evento aberto ou lotado (entrando na fila)
  if (evento.status === 'cancelado' || evento.status === 'encerrado') {
    throw new Error('Não é possível se inscrever em um evento cancelado ou encerrado.')
  }

  const inscricoes = lerInscricoes()

  // RN08: não pode se inscrever duas vezes no mesmo evento
  const jaInscrito = inscricoes.some(
    (i) =>
      i.eventoId === eventoId &&
      i.usuarioId === usuarioId &&
      (i.status === 'confirmado' || i.status === 'aguardando')
  )
  if (jaInscrito) {
    throw new Error('Você já está inscrito neste evento.')
  }
    // Calcula vagas disponíveis (mesma lógica do eventoService)
  const confirmadas = inscricoes.filter(
    (i) => i.eventoId === eventoId && i.status === 'confirmado'
  ).length
  const vagasDisponiveis = evento.vagasTotais - confirmadas

  let novaInscricao

  if (vagasDisponiveis > 0) {
    // Tem vaga: inscrição confirmada direto
    novaInscricao = {
      id: Date.now().toString(),
      eventoId,
      usuarioId,
      status: 'confirmado',
      posicaoFila: null,
      dataInscricao: new Date().toISOString(),
      eventoAlterado: false
    }
  } else {
    // RN07: sem vaga, entra na fila (FIFO)
    const naFila = inscricoes.filter(
      (i) => i.eventoId === eventoId && i.status === 'aguardando'
    ).length

    novaInscricao = {
      id: Date.now().toString(),
      eventoId,
      usuarioId,
      status: 'aguardando',
      posicaoFila: naFila + 1,
      dataInscricao: new Date().toISOString(),
      eventoAlterado: false
    }
  }

  inscricoes.push(novaInscricao)
  salvarInscricoes(inscricoes)

  return novaInscricao
}

function cancelarInscricao(id) {
  const inscricoes = lerInscricoes()
  const inscricao = inscricoes.find((i) => i.id === id)

  if (!inscricao) {
    throw new Error('Inscrição não encontrada.')
  }

  const eventos = lerEventos()
  const evento = eventos.find((e) => e.id === inscricao.eventoId)

  // RN11: depois que o evento já aconteceu, não pode mais cancelar
  const agora = new Date()
  const dataEvento = new Date(evento.dataHora)
  if (dataEvento < agora) {
    throw new Error('Não é possível cancelar após a data do evento.')
  }

  const statusAnterior = inscricao.status
  inscricao.status = 'cancelado'
  inscricao.posicaoFila = null

      if (statusAnterior === 'confirmado') {
    const filaDoEvento = inscricoes
      .filter((i) => i.eventoId === inscricao.eventoId && i.status === 'aguardando')
      .sort((a, b) => a.posicaoFila - b.posicaoFila)

    if (filaDoEvento.length > 0) {
      const primeiroDaFila = filaDoEvento[0]
      const posicaoPromovida = primeiroDaFila.posicaoFila

      primeiroDaFila.status = 'confirmado'
      primeiroDaFila.posicaoFila = null

      reordenarFila(inscricoes, inscricao.eventoId, posicaoPromovida)
    }
  } else if (statusAnterior === 'aguardando') {
    reordenarFila(inscricoes, inscricao.eventoId, inscricao.posicaoFila)
  }

  salvarInscricoes(inscricoes)
  return inscricao
}

function listarInscricoesPorUsuario(usuarioId) {
  const inscricoes = lerInscricoes()
  const eventos = lerEventos()

  const doUsuario = inscricoes.filter((i) => i.usuarioId === usuarioId)

  // Enriquece cada inscrição com os dados do evento relacionado
  return doUsuario.map((inscricao) => {
    const evento = eventos.find((e) => e.id === inscricao.eventoId)
    return {
      ...inscricao,
      evento
    }
  })
}

function reordenarFila(inscricoes, eventoId, posicaoQueSaiu) {
  inscricoes
    .filter(
      (i) =>
        i.eventoId === eventoId &&
        i.status === 'aguardando' &&
        i.posicaoFila > posicaoQueSaiu
    )
    .forEach((i) => {
      i.posicaoFila -= 1
    })
}



module.exports = {
  lerInscricoes,
  salvarInscricoes,
  lerEventos,
  criarInscricao,
  cancelarInscricao,
  reordenarFila,
  listarInscricoesPorUsuario
}