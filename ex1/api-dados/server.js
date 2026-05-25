const mongoose = require('mongoose')
const express = require('express')
const swaggerUi = require('swagger-ui-express')
const YAML = require('yamljs')
const path = require('path')

const app = express()
const jogoRouter = require('./routes/jogoRouter')

app.use(express.json())

const swaggerDoc = YAML.load(path.join(__dirname, 'swagger.yaml'))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc))

app.use('/api', jogoRouter)
app.get('/', (req, res) => res.redirect('/docs'))

const nomeDB = process.env.MONGO_DB || 'jogostabuleiro'
const mongoHost = process.env.MONGO_HOST || 'mongodb'
const mongoUri  = `mongodb://${mongoHost}:27017/${nomeDB}`

mongoose.connect(mongoUri)
  .then(() => console.log(`MongoDB: ligado à base de dados '${nomeDB}'.`))
  .catch(err => console.error(`Erro MongoDB: ${err.message}`))

const PORT = process.env.PORT || 17000
app.listen(PORT, () => console.log(`Servidor à escuta na porta ${PORT}`))