const Livro = require('../models/Livro')

const livroController = {

  // GET /livros  (suporta ?search=X — pesquisa em título e autor)
  getAllLivros: async function (req, res) {
    try {
      const { search } = req.query
      let filter = {}

      if (search) {
        const regex = new RegExp(search, 'i')
        filter = { $or: [{ titulo: regex }, { autor: regex }] }
      }

      const livros = await Livro.find(filter).lean()
      livros.forEach(l => { l._id = l._id.toString() })
      res.json(livros)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // POST /livros
  createLivro: async function (req, res) {
    try {
      const novoLivro = new Livro({
        titulo:  req.body.titulo,
        autor:   req.body.autor,
        paginas: req.body.paginas,
        genero:  req.body.genero,
        lido:    req.body.lido ?? false
      })
      await novoLivro.save()
      res.status(201).json(novoLivro)
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  },

  // PUT /livros/:id  (altera apenas o campo lido)
  updateLivro: async function (req, res) {
    try {
      const livro = await Livro.findByIdAndUpdate(
        req.params.id,
        { lido: req.body.lido },
        { new: true, runValidators: true }
      ).lean()

      if (!livro) {
        return res.status(404).json({ message: 'Livro não encontrado.' })
      }
      livro._id = livro._id.toString()
      res.json(livro)
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  },

  // DELETE /livros/:id
  deleteLivro: async function (req, res) {
    try {
      const livro = await Livro.findByIdAndDelete(req.params.id)
      if (!livro) {
        return res.status(404).json({ message: 'Livro não encontrado.' })
      }
      res.json({ message: 'Livro eliminado com sucesso.', livro })
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }
}

module.exports = livroController