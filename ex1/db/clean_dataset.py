import json

def open_json(filename):
    with open(filename, encoding="utf-8") as f:
        return json.load(f)

def save_json(filename, data):
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

ficheiro = open_json("jogos.json")

if isinstance(ficheiro, list):
    jogos = ficheiro
elif isinstance(ficheiro, dict):
    possiveis_chaves = ["jogos", "games", "data", "items"]
    jogos = None
    for chave in possiveis_chaves:
        if chave in ficheiro:
            jogos = ficheiro[chave]
            break
    if jogos is None:
        for valor in ficheiro.values():
            if isinstance(valor, list):
                jogos = valor
                break
    if jogos is None:
        raise ValueError("Não foi possível encontrar a lista de jogos no ficheiro.")
else:
    raise ValueError("Formato de ficheiro não reconhecido.")

for jogo in jogos:
    if "id" in jogo:
        jogo["_id"] = jogo.pop("id")

save_json("jogos_clean.json", jogos)
print(f"Ficheiro limpo! {len(jogos)} documentos exportados.")