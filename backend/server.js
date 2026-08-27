const express = require('express')

const app = express()
const PORTA = 3000
const rotasEventos = require('./routes/eventos')
const rotasInscricoes = require('./routes/inscricoes')
const cors = require('cors')

app.use(express.json())
app.use(cors())
app.use('/eventos', rotasEventos)
app.use('/inscricoes', rotasInscricoes)

app.get('/', (req, res) => {
  res.send('Backend do NexEvent rodando!')
})

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`)
})


