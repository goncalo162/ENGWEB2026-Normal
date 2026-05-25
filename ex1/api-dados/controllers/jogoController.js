const Jogo = require('../models/Jogo')

const jogoController = {

  // GET /jogos  (suporta ?editora=EEEE)
  getAllJogos: async function (req, res) {
    try {
      const { editora } = req.query

      if (editora) {
        const jogos = await Jogo.find(
          { 'editoras.id': editora },
          { _id: 1, name: 1, year: 1 }
        ).lean()
        return res.json(jogos)
      }

      const jogos = await Jogo.find(
        {},
        { _id: 1, name: 1, year: 1, category: 1, minPlayers: 1 }
      ).lean()
      res.json(jogos)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // GET /jogos/:id
  getJogoById: async function (req, res) {
    try {
      const jogo = await Jogo.findById(req.params.id).lean()
      if (!jogo) return res.status(404).json({ message: 'Jogo não encontrado.' })
      res.json(jogo)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // GET /autores
  getAutores: async function (req, res) {
    try {
      const autores = await Jogo.aggregate([
        { $unwind: '$autores' },
        {
          $group: {
            _id: '$autores.id',
            name: { $first: '$autores.name' },
            jogos: { $push: { id: '$_id', name: '$name' } }
          }
        },
        { $sort: { name: 1 } },
        { $project: { _id: 0, id: '$_id', name: 1, jogos: 1 } }
      ])
      res.json(autores)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // GET /categorias
  getCategorias: async function (req, res) {
    try {
      const categorias = await Jogo.aggregate([
        {
          $group: {
            _id: '$category',
            jogos: { $push: { id: '$_id', name: '$name' } }
          }
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, categoria: '$_id', jogos: 1 } }
      ])
      res.json(categorias)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  },

  // POST /jogos
  createJogo: async function (req, res) {
    try {
      // Aceita "id" no body e mapeia para _id
      const dados = { ...req.body, _id: req.body.id || req.body._id }
      delete dados.id
      const novoJogo = new Jogo(dados)
      await novoJogo.save()
      res.status(201).json(novoJogo)
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  },

  // DELETE /jogos/:id
  deleteJogo: async function (req, res) {
    try {
      const jogo = await Jogo.findByIdAndDelete(req.params.id)
      if (!jogo) return res.status(404).json({ message: 'Jogo não encontrado.' })
      res.json({ message: 'Jogo eliminado com sucesso.', jogo })
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  },

  // PUT /jogos/:id
  updateJogo: async function (req, res) {
    try {
      const jogo = await Jogo.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      ).lean()
      if (!jogo) return res.status(404).json({ message: 'Jogo não encontrado.' })
      res.json(jogo)
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }
}

module.exports = jogoController