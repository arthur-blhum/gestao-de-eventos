const express = require('express')
const router = express.Router()
const eventoService = require('../services/eventoService')

router.post('/', (req, res) => {
  try {
    const novoEvento = eventoService.criarEvento(req.body)
    res.status(201).json(novoEvento)
  } catch (erro) {
    res.status(400).json({ erro: erro.message })
  }
})

router.get('/', (req, res) => {
  const eventos = eventoService.listarEventos()
  res.json(eventos)
})

router.put('/:id', (req, res) => {
  try {
    const eventoAtualizado = eventoService.editarEvento(req.params.id, req.body)
    res.json(eventoAtualizado)
  } catch (erro) {
    res.status(400).json({ erro: erro.message })
  }
})

router.delete('/:id', (req, res) => {
  try {
    const resultado = eventoService.cancelarEvento(req.params.id, req.body)

    if (resultado.precisaConfirmacao) {
      return res.status(409).json(resultado)
    }

    res.json(resultado)
  } catch (erro) {
    res.status(400).json({ erro: erro.message })
  }
})

module.exports = router