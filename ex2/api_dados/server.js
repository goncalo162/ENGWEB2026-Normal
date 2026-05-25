const mongoose = require('mongoose')
const express = require('express')
const livroRouter = require('./routes/livroRouter')

const app = express()

app.use(express.json())

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.sendStatus(200)
  next()
})

// Rotas da API
app.use('/api', livroRouter)

// MongoDB
const nomeDB    = process.env.MONGO_DB   || 'leituras'
const mongoHost = process.env.MONGO_HOST || 'mongodb'
const mongoUri  = `mongodb://${mongoHost}:27017/${nomeDB}`

mongoose.connect(mongoUri)
  .then(() => console.log(`MongoDB: ligado à base de dados '${nomeDB}'.`))
  .catch(err => console.error(`Erro MongoDB: ${err.message}`))

const PORT = process.env.PORT || 19020
app.listen(PORT, () => console.log(`Servidor à escuta na porta ${PORT}`))