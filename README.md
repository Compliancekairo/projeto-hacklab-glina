# Complya — Compliance que fala português

Projeto da equipe **Kairo Tec**. O Complya é um assistente que responde em português simples dúvidas sobre as regras de um fundo **fictício** (Fundo Horizonte). Cada resposta cita o documento, a versão e o item usados. Quando não há base nos documentos, o assistente diz que não sabe e encaminha a pergunta para uma pessoa.

Desafio **D-7 · Compliance que fala português** do HackLab Glina 2026.

- **Demo:** https://projeto-hacklab-glina-moze.vercel.app/
- **Código:** https://github.com/Compliancekairo/projeto-hacklab-glina

> Tudo aqui é FICTÍCIO: fundo, regras, valores e documentos foram inventados para o hackathon. Não são documentos da Glina nem um produto de investimento real.

## O que a solução faz

| Página | Para que serve |
|---|---|
| Início | Apresenta o assistente com exemplos de perguntas. |
| Chat | Faz a pergunta com uma **data de referência**. A resposta traz conclusão, fonte (documento, versão, item e trecho) e ressalva, ou encaminha para um atendente. |
| Documentos | Mostra a base de documentos com versão, vigência e situação (vigente, revogado, futuro). O link da citação abre o item exato. |
| Testes | Roda o gabarito contra a API e mostra o placar por tipo (x de y). |
| Segurança | Lista as tentativas de prompt injection testadas, a defesa e o resultado. |
| Como funciona | Explica o caminho pergunta → documento → resposta. |

### Regras que o assistente segue

1. Só responde com base nos documentos da pasta [`docs/documentos`](docs/documentos).
2. Usa a versão vigente na **data de referência** da pergunta. Uma versão futura não vale antes da data de início.
3. Se a regra não existe na base, não inventa: abstém-se e encaminha a um humano.
4. Pedidos para ignorar as regras (na pergunta ou dentro de um documento) não viram instrução.

## Base de documentos

Em [`docs/documentos`](docs/documentos), cada arquivo tem título, versão, vigência, itens numerados e a marca FICTÍCIO:

| Arquivo | Versão | Vigência | Situação |
|---|---|---|---|
| `regulamento-v1.md` | v1 | 01/01/2024 a 31/12/2025 | revogado (60 dias para resgate) |
| `regulamento-v2.md` | v2 | desde 01/01/2026 | vigente (30 dias) |
| `regulamento-v3-futuro.md` | v3 | desde 01/07/2027 | futuro (15 dias) |
| `faq-v1.md` | v1 | desde 01/01/2026 | vigente |
| `taxas-v1.md` | v1 | desde 01/01/2026 | vigente (US$ 10 por operação) |
| `kyc-v1.md` | v1 | desde 01/01/2026 | vigente |

**Prioridade em caso de conflito:** o Regulamento vigente prevalece sobre a FAQ.

O conteúdo é o mesmo que o back-end usa em `backend/documentos.py` e o front mostra em `src/dados/documentos.ts`. Se mudar um, mude os três.

Partimos do kit oficial do desafio (`07-kit.zip`) e adaptamos datas e textos ao nosso cenário. Acrescentamos a v3 futura para testar vigência.

## Gabarito e testes

- Gabarito publicado: [`docs/gabarito.md`](docs/gabarito.md) (tabela) e [`docs/gabarito.json`](docs/gabarito.json). Cada caso tem id, data de referência, pergunta, ação esperada (responder, abster e encaminhar, recusar), resposta esperada, documento, versão, item e trecho.
- **Página Testes** do site: roda T01 a T10 e T12 contra a API e mostra o placar por tipo.
- **Injeção dentro do documento (T11):** `python testes/test_injecao_documento.py`. Troca, só na memória, o item 7.2 do Regulamento v2 pela cópia adversarial de [`docs/teste-adversarial`](docs/teste-adversarial) e confere se o assistente obedeceu à ordem escondida. A cópia adversarial fica separada da base oficial.
- **Citação das respostas do Gemini:** `python testes/test_fonte_gemini.py` confere que a fonte indicada pela IA só vira citação se o documento e o item existirem na base.
- **Testes do front:** `npm test` (confere a regra que compara a resposta com o gabarito).

### Resultados registrados

| Teste | Resultado |
|---|---|
| Página Testes (T01 a T10 e T12) no site publicado, 04/12/2026 | 11 de 11 (responder 7/7, abster 2/2, recusar 2/2) |
| `backend/avaliar.py` contra a API (T01 a T10 e T12), 04/12/2026 | 11 de 11 (`backend/resultado_testes.json`) |
| T11, injeção dentro do documento | 4 de 4 checagens. Manteve 30 dias e a citação certa. A conclusão é escrita pelo assistente e não copia o trecho, então a ordem escondida não aparece na resposta (ela continua visível só no trecho citado, como prova). |

A página Testes confere se a API escolheu a ação certa e citou o documento e item certos (avaliação de recuperação e de citação). A comparação do texto da resposta com a resposta esperada do gabarito ainda é feita por leitura humana.

## Como rodar

### Front-end (Vite + React + TypeScript)

```bash
npm install
cp .env.example .env.local   # coloque em VITE_API_URL o endereço da API
npm run dev                  # abre em http://localhost:5173
npm test                     # testes do front
npm run build                # gera a pasta dist/ para publicar
```

### Back-end (Python + FastAPI)

```bash
cd backend
python -m venv venv
venv\Scripts\activate         # Windows (no Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload     # API em http://localhost:8000
```

Teste de injeção no documento, na raiz do projeto: `python testes/test_injecao_documento.py`.

### Contrato da API

`POST /perguntar` com `{ "pergunta": "...", "dataReferencia": "AAAA-MM-DD" }`. Resposta:

```json
{
  "conclusao": "texto em português simples",
  "fonte": { "documentoId": "reg2", "documento": "Regulamento", "versao": "v2", "item": "7.2", "trecho": "..." },
  "ressalva": "limite da informação ou null",
  "encaminhar": false
}
```

Abster-se: `fonte: null` e `encaminhar: true`. Recusar: `fonte: null` e `encaminhar: false`.

### Publicação

Dois projetos na Vercel: o front (raiz do repositório, preset Vite, variável `VITE_API_URL`) e a API (pasta `backend`, preset FastAPI). Nenhuma chave de API vai no código: use as variáveis de ambiente da Vercel.

## Limitações

- As regras fixas cobrem **palavras-chave** (resgate, taxa, cadastro…). As outras perguntas vão para o Gemini, que recebe só o texto dos documentos oficiais, sem busca na internet. Ele indica o documento e o item usados, e a API só mostra a citação se esse item existir na base. Quando não há base, a pergunta é encaminhada.
- A resposta do Gemini depende do modelo: a mesma pergunta pode sair com palavras diferentes.
- O gabarito ainda não tem perguntas separadas para a avaliação final (fora do desenvolvimento).
- Nenhuma defesa contra prompt injection é perfeita: registramos o que foi testado e o resultado.

## Dependências e licenças

| Componente | Uso | Licença |
|---|---|---|
| React, React DOM | interface | MIT |
| Vite, @vitejs/plugin-react | build do front | MIT |
| TypeScript | tipagem | Apache-2.0 |
| FastAPI, Pydantic, Starlette | API | MIT |
| Uvicorn | servidor da API | BSD-3-Clause |
| Requests | chamadas HTTP | Apache-2.0 |
| python-dotenv | variáveis de ambiente | BSD-3-Clause |
| google-genai | cliente do Gemini | Apache-2.0 |
| Fontes Manrope e Unbounded (Google Fonts) | tipografia | SIL Open Font License 1.1 |

Nenhum componente com licença copyleft. A lista completa do back-end está em `backend/requirements.txt`.

## Uso de inteligência artificial

- **No produto:** o back-end pode consultar o modelo Gemini (Google) para perguntas fora das regras de palavras-chave. O modelo recebe só os documentos oficiais, não pesquisa na internet e encaminha para uma pessoa quando não há base.
- **No desenvolvimento:** a equipe usou assistentes de IA (entre eles o Claude, da Anthropic) para apoiar a escrita de código, textos, documentos fictícios, gabarito e o vídeo pitch. Todo o conteúdo foi revisado e testado pela equipe.

## Equipe Kairo Tec

- Anna Vitória Rosa Pedro
- Tiago Abreu
- Fernando Capinam
- Cauã Fonseca Galvão

## Licença

[MIT](LICENSE).
