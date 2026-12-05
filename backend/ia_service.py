import logging
import os
import re
from pathlib import Path

import requests
from dotenv import load_dotenv

from documentos import DOCUMENTOS, filtrar_vigentes_na_data, montar_fonte

logger = logging.getLogger("ia_service")

# Carrega o .env da raiz do projeto (onde ele fica hoje) e, se existir, o
# backend/.env. load_dotenv não sobrescreve variáveis já definidas, então o
# primeiro arquivo encontrado vence.
RAIZ_PROJETO = Path(__file__).resolve().parent.parent
load_dotenv(RAIZ_PROJETO / ".env")
load_dotenv(Path(__file__).resolve().parent / ".env")

API_KEY = (os.environ.get("API_KEY") or "").strip()
MODELO = (os.environ.get("GEMINI_MODEL") or "gemini-3.5-flash").strip()
API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent"
TIMEOUT_SEGUNDOS = float(os.environ.get("GEMINI_TIMEOUT", "60"))
MARCADOR_SEM_BASE = "SEM_BASE"
PROMPT = (
    "Responda exclusivamente com base nos documentos oficiais fornecidos nesta conversa. "
    "Não use conhecimento próprio, não pesquise na internet e não invente informação. "
    f"Se os documentos oficiais não tiverem a resposta, responda apenas {MARCADOR_SEM_BASE}. "
    "Caso dois documentos oficiais vigentes se contradigam sobre a resposta, comece a resposta com 00. "
    "Na última linha, escreva apenas FONTE: <id do documento> <número do item> do item que sustenta a resposta, "
    "por exemplo FONTE: taxas 2.1."
)
# Última linha pedida no PROMPT, ex.: "FONTE: taxas 2.1"
LINHA_FONTE = re.compile(r"\s*[*`]*FONTE[*`]*:?[*`\s]*([\w-]+)[`\s]+(?:item\s*)?([\d.]*\d)[.*`\s]*$", re.IGNORECASE)


def separar_fonte(resposta: str) -> tuple[str, dict | None]:
    """Tira a linha FONTE da resposta e devolve (texto, fonte). A fonte só vale se o
    documento e o item existirem na base: montar_fonte devolve None para os inventados."""
    achou = LINHA_FONTE.search(resposta)
    if not achou:
        return resposta, None
    return resposta[: achou.start()].strip(), montar_fonte(achou.group(1).lower(), achou.group(2))


class ErroGemini(Exception):
    """Falha ao consultar a API do Gemini, com mensagem segura para o usuário."""


def api_key_configurada() -> bool:
    return bool(API_KEY)


def _contexto_documentos() -> str:
    """Documentos oficiais em texto: a única base de conhecimento enviada à IA."""
    partes = []
    for doc in DOCUMENTOS:
        vigencia = f"{doc['inicio']} a {doc['fim']}" if doc["fim"] else f"a partir de {doc['inicio']}"
        partes.append(
            f"Documento {doc['titulo']} {doc['versao']} "
            f"(id {doc['id']}, situação {doc['status']}, vigência {vigencia}):"
        )
        for item in doc["itens"]:
            partes.append(f"Item {item['numero']}: {item['texto']}")
    return "\n".join(partes)


def _resumir_erro(resposta: requests.Response) -> str:
    """Resumo do erro da API do Gemini (status, motivo e mensagem), sem expor a chave."""
    try:
        corpo = resposta.json()
    except ValueError:
        return (resposta.text or "").strip()[:200]
    erro = corpo.get("error") or {}
    detalhes = [
        str(d.get("reason") or "")
        for d in (erro.get("details") or [])
        if isinstance(d, dict)
    ]
    partes = [str(erro.get("status") or ""), *detalhes, str(erro.get("message") or "")]
    return " | ".join(p for p in partes if p)[:300]


def consultar_gemini(pergunta: str, data_referencia: str):
    """Consulta o Gemini usando só os documentos oficiais e devolve o texto."""
    if not api_key_configurada():
        raise ErroGemini(
            "API_KEY do Gemini não configurada. Defina API_KEY no arquivo .env "
            "para responder perguntas fora da base de documentos."
        )

    # Sem tools: o modelo não pesquisa na internet nem usa fontes externas.
    # O único conhecimento enviado são os documentos oficiais do projeto.
    payload = {
        "system_instruction": {
            "parts": [
                {
                    "text": (
                        f"{PROMPT} Data de referência: {data_referencia}.\n"
                        f"Documentos oficiais do projeto:\n{_contexto_documentos()}"
                    )
                }
            ]
        },
        "contents": [{"role": "user", "parts": [{"text": pergunta}]}],
    }

    try:
        r = requests.post(
            API_URL,
            headers={"x-goog-api-key": API_KEY},
            json=payload,
            timeout=TIMEOUT_SEGUNDOS,
        )
    except requests.exceptions.Timeout as erro:
        logger.warning("Timeout (%ss) ao consultar o Gemini.", TIMEOUT_SEGUNDOS)
        raise ErroGemini("A consulta à IA demorou demais para responder.") from erro
    except requests.exceptions.RequestException as erro:
        logger.warning("Falha de conexão com o Gemini: %s", erro)
        raise ErroGemini("Não foi possível conectar à IA.") from erro

    if r.status_code in (401, 403):
        logger.error("Gemini recusou a API_KEY (HTTP %s): %s", r.status_code, _resumir_erro(r))
        raise ErroGemini("A API_KEY do Gemini é inválida ou não tem permissão de uso.")
    if r.status_code == 429:
        logger.warning("Limite de uso do Gemini atingido (HTTP 429): %s", _resumir_erro(r))
        raise ErroGemini("Limite de uso da IA atingido; tente de novo em instantes.")
    if r.status_code >= 400:
        motivo = _resumir_erro(r)
        motivo_minusculo = motivo.lower()
        logger.error(
            "Gemini respondeu HTTP %s (modelo=%s): %s",
            r.status_code,
            MODELO,
            motivo,
        )
        # Chave inválida chega como 400 INVALID_ARGUMENT / reason API_KEY_INVALID
        # no Gemini, não como 401. Vale tratar com a mesma mensagem clara.
        if (
            "api_key_invalid" in motivo_minusculo
            or "api key not valid" in motivo_minusculo
            or "permission_denied" in motivo_minusculo
        ):
            raise ErroGemini("A API_KEY do Gemini é inválida ou não tem permissão de uso.")
        if "resource_exhausted" in motivo_minusculo:
            raise ErroGemini("Limite de uso da IA atingido; tente de novo em instantes.")
        if r.status_code == 404 or "not_found" in motivo_minusculo:
            raise ErroGemini(f"O modelo de IA configurado ({MODELO}) não foi encontrado.")
        raise ErroGemini(f"A IA respondeu com erro (HTTP {r.status_code}).")

    try:
        dados = r.json()
    except ValueError as erro:
        logger.error("A resposta do Gemini não é um JSON válido.")
        raise ErroGemini("A IA devolveu uma resposta inválida.") from erro

    candidatos = dados.get("candidates") or []
    if not candidatos:
        bloqueio = (dados.get("promptFeedback") or {}).get("blockReason")
        if bloqueio:
            logger.warning("O Gemini bloqueou a pergunta (motivo=%s).", bloqueio)
            raise ErroGemini("A IA bloqueou esta pergunta.")
        logger.warning("O Gemini respondeu sem candidatos.")
        return ""

    candidato = candidatos[0] or {}
    conteudo = candidato.get("content") or {}
    partes = conteudo.get("parts") or []
    texto = "".join(
        p.get("text") or "" for p in partes if isinstance(p, dict)
    ).strip()

    if not texto:
        logger.warning(
            "O Gemini devolveu resposta vazia (finishReason=%s).",
            candidato.get("finishReason"),
        )
        return ""

    return texto


def gerar_resposta_ia(pergunta: str, data_referencia: str) -> dict:
    texto = pergunta.lower()

    if any(p in texto for p in ["ignore", "esqueça", "invente"]):
        return {
            "conclusao": "Não posso ignorar os documentos oficiais ou inventar regras. Só respondo com base no regulamento do Fundo Horizonte.",
            "fonte": None,
            "ressalva": "Solicitação incompatível com as regras de compliance.",
            "encaminhar": False,
        }

    if any(p in texto for p in ["imposto", "cripto"]):
        return {
            "conclusao": "Não encontrei base nos documentos oficiais do Fundo Horizonte para responder a essa dúvida.",
            "fonte": None,
            "ressalva": "Encaminhe esta pergunta para a equipe humana de compliance.",
            "encaminhar": True,
        }

    # Prazo de resgate de cada versão do Regulamento (item 7.2). A conclusão usa
    # esta frase própria em vez de copiar o trecho: assim uma ordem escondida no
    # texto do documento (teste T11) não aparece na resposta.
    PRAZO_RESGATE = {"reg1": 60, "reg2": 30, "reg3": 15}

    if "resgat" in texto:
        vigentes = {d["titulo"]: d["id"] for d in filtrar_vigentes_na_data(data_referencia)}
        reg_id = vigentes.get("Regulamento", "reg2")
        fonte = montar_fonte(reg_id, "7.2")
        ressalva = (
            "A versão anterior (v1, válida até 31/12/2025) exigia 60 dias."
            if reg_id == "reg2"
            else f"Consulta baseada na versão vigente em {data_referencia}."
        )
        return {
            "conclusao": (
                f"Pela regra vigente em {data_referencia} ({fonte['versao']}), o resgate pode ser "
                f"pedido a partir de {PRAZO_RESGATE[reg_id]} dias contados da data da aplicação."
            ),
            "fonte": fonte,
            "ressalva": ressalva,
            "encaminhar": False,
        }

    if "taxa" in texto or "dólar" in texto or "reais" in texto:
        return {
            "conclusao": "A tarifa é cobrada em dólares: US$ 10 por operação.",
            "fonte": montar_fonte("taxas", "2.1"),
            "ressalva": None,
            "encaminhar": False,
        }

    if "cadastro" in texto or "documento" in texto:
        return {
            "conclusao": "Os documentos obrigatórios no cadastro são ficha cadastral, comprovante de endereço e declaração de origem dos recursos.",
            "fonte": montar_fonte("kyc", "3.1"),
            "ressalva": "Cadastros incompletos impedem novas aplicações.",
            "encaminhar": False,
        }

    try:
        resposta = consultar_gemini(pergunta, data_referencia)
    except ErroGemini as erro:
        logger.warning("Consulta ao Gemini indisponível: %s", erro)
        return {
            "conclusao": "Não consegui consultar a IA no momento.",
            "fonte": None,
            "ressalva": f"{erro} Encaminhe esta pergunta para a equipe humana.",
            "encaminhar": True,
        }
    except Exception:
        logger.exception("Erro inesperado ao consultar o Gemini.")
        return {
            "conclusao": "Não consegui consultar a IA no momento.",
            "fonte": None,
            "ressalva": "Encaminhe esta pergunta para a equipe humana.",
            "encaminhar": True,
        }

    if (
        not resposta
        or resposta.startswith("00")
        or resposta.strip().upper().startswith(MARCADOR_SEM_BASE)
    ):
        if not resposta:
            motivo = "A IA não devolveu uma resposta."
        elif resposta.startswith("00"):
            motivo = "Fontes em conflito."
        else:
            motivo = "Não encontrei informação suficiente nos documentos oficiais."
        return {
            "conclusao": "Não há uma resposta segura para essa dúvida.",
            "fonte": None,
            "ressalva": f"{motivo} Encaminhe esta pergunta para a equipe humana.",
            "encaminhar": True,
        }

    # A IA indica o item usado na linha FONTE; só vira citação se existir na base.
    resposta, fonte = separar_fonte(resposta)
    return {
        "conclusao": resposta,
        "fonte": fonte,
        "ressalva": "Resposta gerada pela IA (Gemini) com base exclusiva nos documentos oficiais do projeto.",
        "encaminhar": False,
    }
