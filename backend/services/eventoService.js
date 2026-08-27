const fs = require('fs')
const path = require('path')

const CAMINHO_ARQUIVO = path.join(__dirname, '..', 'data', 'eventos.json')

const CAMINHO_INSCRICOES = path.join(__dirname, '..', 'data', 'inscricoes.json')



function lerInscricoes() {
  const conteudo = fs.readFileSync(CAMINHO_INSCRICOES, 'utf-8')
  return JSON.parse(conteudo)
}



function lerEventos() {
  const conteudo = fs.readFileSync(CAMINHO_ARQUIVO, 'utf-8')
  return JSON.parse(conteudo)
}



function salvarEventos(eventos) {
  fs.writeFileSync(CAMINHO_ARQUIVO, JSON.stringify(eventos, null, 2))
}



function listarEventos() {
  const eventos = lerEventos()
  const inscricoes = lerInscricoes()
  const agora = new Date()

  return eventos
    .filter((evento) => new Date(evento.dataHora) >= agora)
    .map((evento) => {
      const confirmadas = inscricoes.filter(
        (inscricao) => inscricao.eventoId === evento.id && inscricao.status === 'confirmado'
      ).length

      const vagasDisponiveis = evento.vagasTotais - confirmadas

      // RN06: se não sobrou vaga, o status vira "lotado" (visualmente, na resposta)
      let statusCalculado = evento.status
      if (evento.status === 'aberto' && vagasDisponiveis <= 0) {
        statusCalculado = 'lotado'
      }

      return {
        ...evento,
        vagasDisponiveis,
        status: statusCalculado
      }
    })
}



function criarEvento(dados) {
  const { titulo, descricao, dataHora, local, vagasTotais, criadoPor } = dados

  // RN03: não pode ter data no passado
  const agora = new Date()
  const dataEvento = new Date(dataHora)
  if (dataEvento < agora) {
    throw new Error('A data do evento não pode estar no passado.')
  }

  // RN04: vagas deve ser maior que zero
  if (!vagasTotais || vagasTotais <= 0) {
    throw new Error('A quantidade de vagas deve ser maior que zero.')
  }

  const eventos = lerEventos()

  // RN01: estrutura do evento, com status inicial "aberto"
  const novoEvento = {
    id: Date.now().toString(),
    titulo,
    descricao,
    dataHora,
    local,
    vagasTotais,
    status: 'aberto',
    criadoPor
  }

  eventos.push(novoEvento)
  salvarEventos(eventos)

  return novoEvento
}



function editarEvento(id, dadosNovos) {
  const eventos = lerEventos()
  const evento = eventos.find((e) => e.id === id)

  if (!evento) {
    throw new Error('Evento não encontrado.')
  }

  if (evento.status === 'cancelado' || evento.status === 'encerrado') {
  throw new Error('Não é possível editar um evento cancelado ou encerrado.')
  }

  const inscricoes = lerInscricoes()
  const confirmadas = inscricoes.filter(
    (i) => i.eventoId === id && i.status === 'confirmado'
  ).length

  // RN13: não pode reduzir vagas abaixo do nº de confirmados
  if (dadosNovos.vagasTotais !== undefined && dadosNovos.vagasTotais < confirmadas) {
    throw new Error(
      `Não é possível reduzir as vagas para menos de ${confirmadas}, número de inscritos confirmados.`
    )
  }

  // RN14: se mudou data/hora ou local, marca as inscrições ativas com o badge
  const mudouDataOuLocal =
    (dadosNovos.dataHora !== undefined && dadosNovos.dataHora !== evento.dataHora) ||
    (dadosNovos.local !== undefined && dadosNovos.local !== evento.local)

  if (mudouDataOuLocal) {
    inscricoes
      .filter(
        (i) => i.eventoId === id && (i.status === 'confirmado' || i.status === 'aguardando')
      )
      .forEach((i) => {
        i.eventoAlterado = true
      })
    salvarInscricoes(inscricoes)
  }

  // RN12: aplica as mudanças (mescla os dados novos com o evento existente)
  Object.assign(evento, dadosNovos)
  salvarEventos(eventos)

  return evento
}



function cancelarEvento(id, opcoes) {
  const { confirmado, justificativa } = opcoes || {}

  const eventos = lerEventos()
  const evento = eventos.find((e) => e.id === id)

  if (!evento) {
    throw new Error('Evento não encontrado.')
  }

  const inscricoes = lerInscricoes()
  const confirmadas = inscricoes.filter(
    (i) => i.eventoId === id && i.status === 'confirmado'
  ).length

  const percentualPreenchido = confirmadas / evento.vagasTotais

  // RN16: se >= 50% preenchido, exige confirmação + justificativa
  if (percentualPreenchido >= 0.5) {
    if (!confirmado) {
      return {
        precisaConfirmacao: true,
        mensagem: `Este evento está com ${Math.round(percentualPreenchido * 100)}% das vagas preenchidas. Confirme o cancelamento com uma justificativa.`
      }
    }
    if (!justificativa) {
      throw new Error('É necessário informar uma justificativa para cancelar este evento.')
    }
  }
  // RN17: cancela o evento e todas as inscrições relacionadas
  evento.status = 'cancelado'
  salvarEventos(eventos)

  inscricoes
    .filter(
      (i) => i.eventoId === id && (i.status === 'confirmado' || i.status === 'aguardando')
    )
    .forEach((i) => {
      i.status = 'cancelado'
      i.posicaoFila = null
    })
  salvarInscricoes(inscricoes)

  return {
    precisaConfirmacao: false,
    evento
  }
}



function salvarInscricoes(inscricoes) {
  fs.writeFileSync(CAMINHO_INSCRICOES, JSON.stringify(inscricoes, null, 2))
}

module.exports = {
  lerEventos,
  salvarEventos,
  criarEvento,
  listarEventos,
  salvarInscricoes,
  editarEvento,
  cancelarEvento
}