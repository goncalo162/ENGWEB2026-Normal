const express = require('express')
const router  = express.Router()
const jogoController = require('../controllers/jogoController')

// Listar todos os jogos (suporta ?editora=EEEE)
router.get('/jogos', jogoController.getAllJogos)

// Consultar um jogo completo
router.get('/jogos/:id', jogoController.getJogoById)

// Criar um novo jogo
router.post('/jogos', jogoController.createJogo)

// Alterar um jogo existente
router.put('/jogos/:id', jogoController.updateJogo)

// Eliminar um jogo
router.delete('/jogos/:id', jogoController.deleteJogo)

// Listar autores ordenados alfabeticamente (sem repetições)
router.get('/autores', jogoController.getAutores)

// Listar categorias ordenadas alfabeticamente (sem repetições)
router.get('/categorias', jogoController.getCategorias)

module.exports = router