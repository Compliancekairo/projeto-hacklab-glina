import json
from datetime import date, datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from ia_service import gerar_resposta_ia

app = FastAPI(title="API Cláusula - Compliance")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Contrato exato de assistente.ts ---
class RequisicaoPergunta(BaseModel):
    pergunta: str
    dataReferencia: str = Field(default_factory=lambda: date.today().isoformat())

class Fonte(BaseModel):
    documentoId: str
    documento: str
    versao: str
    item: str
    trecho: str

class Resposta(BaseModel):
    conclusao: str
    fonte: Fonte | None = None
    ressalva: str | None = None
    encaminhar: bool

# --- Registro de auditoria ---
def registrar_auditoria(pergunta: str, data_ref: str, resposta: dict):
    registro = {
        "timestamp": datetime.now().isoformat(),
        "dataReferencia": data_ref,
        "pergunta": pergunta,
        "conclusao": resposta.get("conclusao"),
        "fonte": resposta.get("fonte"),
        "ressalva": resposta.get("ressalva"),
        "encaminhar": resposta.get("encaminhar"),
    }
    with open("/tmp/auditoria_chat.jsonl", "a", encoding="utf-8") as arquivo:
        arquivo.write(json.dumps(registro, ensure_ascii=False) + "\n")

# --- Rotas ---
@app.get("/")
def verificar_status():
    return {"status": "API Cláusula online"}

@app.post("/perguntar", response_model=Resposta)
def perguntar(dados: RequisicaoPergunta):
    try:
        resultado = gerar_resposta_ia(dados.pergunta, dados.dataReferencia)
        registrar_auditoria(dados.pergunta, dados.dataReferencia, resultado)
        return Resposta(**resultado)
    except Exception as erro:
        raise HTTPException(status_code=500, detail=str(erro))

@app.get("/logs")
def listar_logs():
    try:
        with open("/tmp/auditoria_chat.jsonl", "r", encoding="utf-8") as arquivo:
            return [json.loads(linha) for linha in arquivo]
    except FileNotFoundError:
        return []