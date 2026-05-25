const express = require('express')
const router  = express.Router()
const livroController = require('../controllers/livroController')

// Listar todos os livros (suporta ?search=X)
router.get('/livros', livroController.getAllLivros)

// Criar um novo livro
router.post('/livros', livroController.createLivro)

// Alterar o estado lido de um livro
router.put('/livros/:id', livroController.updateLivro)

// Eliminar um livro
router.delete('/livros/:id', livroController.deleteLivro)

module.exports = router