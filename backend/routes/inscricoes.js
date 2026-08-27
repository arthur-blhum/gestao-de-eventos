const express = require('express')
const router = express.Router()
const inscricaoService = require('../services/inscricaoService')

router.post('/', (req, res) => {
  try {
    const novaInscricao = inscricaoService.criarInscricao(req.body)
    res.status(201).json(novaInscricao)
  } catch (erro) {
    res.status(400).json({ erro: erro.message })
  }
})

router.delete('/:id', (req, res) => {
  try {
    const inscricaoCancelada = inscricaoService.cancelarInscricao(req.params.id)
    res.json(inscricaoCancelada)
  } catch (erro) {
    res.status(400).json({ erro: erro.message })
  }
})

router.get('/', (req, res) => {
  const { usuarioId } = req.query

  if (!usuarioId) {
    return res.status(400).json({ erro: 'É necessário informar o usuarioId.' })
  }

  const inscricoes = inscricaoService.listarInscricoesPorUsuario(usuarioId)
  res.json(inscricoes)
})

module.exports = router