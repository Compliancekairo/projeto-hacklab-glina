import json
import logging
import tempfile
from datetime import date, datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ia_service import MODELO, api_key_configurada, gerar_resposta_ia

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("main")

# Caminho que funciona no Linux (/tmp) e no Windows (%TEMP%).
ARQUIVO_AUDITORIA = Path(tempfile.gettempdir()) / "auditoria_chat.jsonl"

app = FastAPI(title="API Kairo Tec - Compliance")

if not api_key_configurada():
    logger.warning(
        "API_KEY do Gemini não configurada. Defina API_KEY no arquivo .env para "
        "responder perguntas fora da base de documentos (as perguntas fora das "
        "regras de palavras-chave serão encaminhadas para a equipe humana)."
    )
else:
    logger.info("Integração com o Gemini ativa (modelo=%s).", MODELO)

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
    try:
        with open(ARQUIVO_AUDITORIA, "a", encoding="utf-8") as arquivo:
            arquivo.write(json.dumps(registro, ensure_ascii=False) + "\n")
    except OSError:
        # A auditoria não pode derrubar a resposta ao usuário.
        logger.exception("Não foi possível gravar o registro de auditoria em %s.", ARQUIVO_AUDITORIA)

# --- Rotas ---
@app.get("/")
def verificar_status():
    return {"status": "API Kairo Tec online"}

@app.post("/perguntar", response_model=Resposta)
def perguntar(dados: RequisicaoPergunta):
    pergunta = dados.pergunta.strip()
    if not pergunta:
        raise HTTPException(status_code=422, detail="A pergunta não pode estar vazia.")

    try:
        resultado = gerar_resposta_ia(pergunta, dados.dataReferencia)
        registrar_auditoria(pergunta, dados.dataReferencia, resultado)
        return Resposta(**resultado)
    except Exception:
        logger.exception("Erro inesperado ao responder a pergunta.")
        raise HTTPException(
            status_code=500,
            detail="Não foi possível responder agora. Tente de novo em instantes.",
        )

@app.get("/logs")
def listar_logs():
    try:
        with open(ARQUIVO_AUDITORIA, "r", encoding="utf-8") as arquivo:
            return [json.loads(linha) for linha in arquivo]
    except FileNotFoundError:
        return []
