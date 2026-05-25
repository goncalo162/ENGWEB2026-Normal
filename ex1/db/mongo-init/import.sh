#!/bin/bash

# Importa o JSON para a base de dados jogostabuleiro, coleção jogos
mongoimport --host localhost --db jogostabuleiro --collection jogos --type json --file /docker-entrypoint-initdb.d/jogos_clean.json --jsonArray

# Índice para filtrar por ano (query: ?ano=YYYY)
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "year": 1 })'

# Índice para filtrar por categoria (query: ?categoria=Family)
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "category": 1 })'

# Índice para filtrar por editora (query: ?editora=EEEE)
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "editoras.id": 1 })'

# Índice para listar autores (ordenados alfabeticamente)
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "autores.name": 1 })'

# Índice para listar mecânicas
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "mecanicas.id": 1 })'

# Índice para pesquisa por nome do jogo
mongosh jogostabuleiro --eval 'db.jogos.createIndex({ "name": 1 })'