const mongoose = require('mongoose')

const autorSchema = new mongoose.Schema
({
  id: { type: String, required: true },
  name: { type: String, required: true }
}, { _id: false })


const editoraSchema = new mongoose.Schema
({
  id: { type: String, required: true },
  name: { type: String, required: true },
  country: { type: String }
}, { _id: false })


const mecanicaSchema = new mongoose.Schema
({
  id:{ type: String, required: true },
  name: { type: String, required: true }
}, { _id: false })


const premioSchema = new mongoose.Schema
({
  id: { type: String, required: true },
  name: { type: String, required: true },
  year: { type: Number }
}, { _id: false })


const jogoSchema = new mongoose.Schema
({
  _id: { type: String },
  name: { type: String, required: true },
  year: { type: Number, required: true },
  category: { type: String, required: true },
  minPlayers: { type: Number, required: true },
  maxPlayers: { type: Number, required: true },
  playingTimeMinutes: { type: Number },
  descriptionEN: { type: String },
  autores: { type: [autorSchema], default: [] },
  editoras: { type: [editoraSchema], default: [] },
  mecanicas: { type: [mecanicaSchema], default: [] },
  premios: { type: [premioSchema], default: [] }
}, { versionKey: false })  // remove o campo __v


const Jogo = mongoose.model('Jogo', jogoSchema, 'jogos')
module.exports = Jogo