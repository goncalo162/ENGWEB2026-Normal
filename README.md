# EngWeb2026 — Exame de Época Normal

**Aluno:** [Nome]  
**Data:** 25 de Maio de 2026

---

## Estrutura do repositório

```
.
├── README.md
├── ex1/                        # Exercício 1 — API de Jogos de Tabuleiro
│   ├── db/
│   │   ├── Dockerfile
│   │   ├── clean_dataset.py        # Script de limpeza e transformação do dataset
│   │   ├── queries.txt             # Queries MongoDB (warm-up)
│   │   ├── jogos_clean.json    # Dataset transformado (gerado pelo clean_dataset.py)
│   │   └── mongo-init/
│   │       └── import.sh
│   └── api-dados/
│       ├── Dockerfile
│       ├── package.json
│       ├── server.js
│       ├── swagger.yml
│       ├── models/Jogo.js
│       ├── controllers/jogoController.js
│       └── routes/jogoRouter.js
│   └── docker-compose.yml
└── ex2/                        # Exercício 2 — Reading List
    ├── db/
    │   ├── Dockerfile
    │   ├── livros.json
    │   └── mongo-init/
    │       └── import.sh
    ├── api_dados/
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── server.js
    │   ├── models/Livro.js
    │   ├── controllers/livroController.js
    │   └── routes/livroRouter.js
    ├── interface/
    │   ├── Dockerfile
    │   └── index.html
    └── docker-compose.yml
```

---

## Exercício 1 — API de Jogos de Tabuleiro

### Persistência de dados

O dataset original (`jogos.json`) foi processado com o script `clean_dataset.py` antes da importação. A principal transformação efectuada foi a conversão do campo `id` de cada documento (ex: `"catan"`) para `_id`, de modo a que o MongoDB use directamente o identificador do dataset como chave primária. Isto simplifica todas as queries da API — um `findById("catan")` funciona sem qualquer lógica adicional.

O schema Mongoose define `_id: { type: String }` em vez do ObjectId por defeito, e usa sub-schemas sem `_id` próprio para os arrays de `autores`, `editoras`, `mecanicas` e `premios`.

A base de dados chama-se **jogostabuleiro** e a coleção principal **jogos**.

### Setup — preparar o dataset

Antes de arrancar o Docker, é necessário gerar o ficheiro `jogos_clean.json` a partir do dataset original:

```bash
cd ex1/
python clean_dataset.py   # lê jogos.json, escreve db/jogos_clean.json
```

> O script detecta automaticamente se o ficheiro é um array directo ou um objecto com uma chave que contém a lista.

### Executar

```bash
cd ex1/
docker compose up --build
```

Para re-importar o dataset do zero (apagar volume e reimportar):

```bash
docker compose down -v
docker compose up --build
```

### Serviços

| Serviço | URL |
|---|---|
| API de dados | http://localhost:17000/api |
| Swagger UI | http://localhost:17000/docs |

### Rotas disponíveis

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/jogos` | Lista todos os jogos (`_id`, `name`, `year`, `category`, `minPlayers`) |
| GET | `/api/jogos?editora=EEEE` | Lista jogos da editora com id `EEEE` |
| GET | `/api/jogos/:id` | Devolve toda a informação do jogo (ex: `/api/jogos/catan`) |
| POST | `/api/jogos` | Acrescenta um novo jogo |
| PUT | `/api/jogos/:id` | Altera o jogo com o id indicado |
| DELETE | `/api/jogos/:id` | Elimina o jogo com o id indicado |
| GET | `/api/autores` | Lista de autores ordenada alfabeticamente, sem repetições |
| GET | `/api/categorias` | Lista de categorias ordenada alfabeticamente, sem repetições |

### Queries MongoDB (warm-up)

Para executar as queries, entrar no mongosh:

```bash
docker exec -it mongo-jogos mongosh jogostabuleiro
```

**1. Quantos jogos estão registados na base de dados?**
```js
db.jogos.find().count()
```

**2. Quantos jogos pertencem à categoria "Family"?**
```js
db.jogos.find({ category: "Family" }).count()
```

**3. Lista de autores ordenada alfabeticamente e sem repetições:**
```js
db.jogos.aggregate([
  { $unwind: "$autores" },
  { $group: { _id: "$autores.id", name: { $first: "$autores.name" } } },
  { $sort: { name: 1 } },
  { $project: { _id: 0, id: "$_id", name: 1 } }
])
```

**4. Distribuição de jogos por ano de lançamento:**
```js
db.jogos.aggregate([
  { $group: { _id: "$year", total: { $sum: 1 } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, year: "$_id", total: 1 } }
])
```

**5. Distribuição de jogos por editora:**
```js
db.jogos.aggregate([
  { $unwind: "$editoras" },
  { $group: { _id: "$editoras.id", editora: { $first: "$editoras.name" }, total: { $sum: 1 } } },
  { $sort: { editora: 1 } },
  { $project: { _id: 0, id: "$_id", editora: 1, total: 1 } }
])
```

---

## Exercício 2 — A Minha Lista de Leituras

### Persistência de dados

O modelo de dados foi derivado a partir da análise do `index.html` fornecido. O frontend Vue.js efectua operações sobre objectos com os campos `titulo`, `autor`, `paginas`, `genero` e `lido`. O schema Mongoose reflecte exactamente esses campos:

```js
{
  titulo:  String  (obrigatório),
  autor:   String  (obrigatório),
  paginas: Number  (obrigatório),
  genero:  String  (obrigatório),
  lido:    Boolean (default: false)
}
```

O `_id` é gerado automaticamente pelo MongoDB (ObjectId), já que os livros não têm um identificador natural no dataset. A base de dados chama-se **leituras** e a coleção **livros**.

O dataset inicial (`livros.json`) contém 8 registos exemplificativos com valores variados para o campo `lido`, permitindo testar ambos os estados da interface.

### Arquitectura dos serviços

O ambiente é composto por três serviços Docker completamente separados:

- **mongodb** — base de dados MongoDB, acessível apenas na rede interna Docker (sem port binding para o exterior). Ao iniciar, importa automaticamente o dataset e cria os índices.
- **api** — API REST em Express/Node.js, exposta na porta 19020. Inclui CORS para permitir chamadas do browser à interface.
- **interface** — servidor Nginx que serve o `index.html` estático, exposto na porta 19021.

### Executar

```bash
cd ex2/
docker compose up --build
```

Para re-importar o dataset do zero:

```bash
docker compose down -v
docker compose up --build
```

### Serviços

| Serviço | URL |
|---|---|
| Interface (Nginx) | http://localhost:19021 |
| API de dados | http://localhost:19020/api/livros |

### Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/livros` | Lista todos os livros |
| GET | `/api/livros?search=X` | Pesquisa por título ou autor (case-insensitive) |
| POST | `/api/livros` | Acrescenta um novo livro (`titulo`, `autor`, `paginas`, `genero`) |
| PUT | `/api/livros/:id` | Altera o estado `lido` do livro |
| DELETE | `/api/livros/:id` | Elimina o livro |

### Testar

Abrir o browser em http://localhost:19021. A interface Vue.js comunica automaticamente com a API em http://localhost:19020/api/livros.

Para testar a API directamente:

```bash
# Listar todos os livros
curl http://localhost:19020/api/livros

# Pesquisar
curl "http://localhost:19020/api/livros?search=orwell"

# Criar livro
curl -X POST http://localhost:19020/api/livros \
  -H "Content-Type: application/json" \
  -d '{"titulo":"O Hobbit","autor":"Tolkien","paginas":310,"genero":"Fantasia"}'

# Marcar como lido (substituir <id> pelo _id devolvido)
curl -X PUT http://localhost:19020/api/livros/<id> \
  -H "Content-Type: application/json" \
  -d '{"lido":true}'

# Eliminar
curl -X DELETE http://localhost:19020/api/livros/<id>
```