#!/bin/bash

# Importa o JSON para a base de dados leituras, coleção livros
mongoimport --host localhost --db leituras --collection livros --type json --file /docker-entrypoint-initdb.d/livros.json --jsonArray

# Índice para pesquisa por título
mongosh leituras --eval 'db.livros.createIndex({ "titulo": 1 })'

# Índice para pesquisa por autor
mongosh leituras --eval 'db.livros.createIndex({ "autor": 1 })'

# Índice para filtrar por estado de leitura
mongosh leituras --eval 'db.livros.createIndex({ "lido": 1 })'