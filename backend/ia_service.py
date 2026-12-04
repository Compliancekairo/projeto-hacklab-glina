import os
import requests

from documentos import filtrar_vigentes_na_data, montar_fonte

MODELO = "gemini-2.5-flash"
API_KEY = os.environ.get("API_KEY")
API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent"
PROMPT = (
    "No final da resposta você deve colocar o link dos sites utilizados para responder. "
    "Sem link do site utilizado para responder, não responda. "
    "Caso haja conflito entre respostas confiáveis, comece a resposta com 00."
)


def consultar_gemini(pergunta: str, data_referencia: str):
    if not API_KEY:
        raise RuntimeError("API_KEY não definida")

    r = requests.post(
        API_URL,
        headers={"x-goog-api-key": API_KEY},
        json={
            "system_instruction": {
                "parts": [{"text": f"{PROMPT} Data de referência: {data_referencia}."}]
            },
            "tools": [{"google_search": {}}],
            "contents": [{"role": "user", "parts": [{"text": pergunta}]}],
        },
        timeout=300,
    )
    r.raise_for_status()
    candidato = r.json()["candidates"][0]
    partes = candidato["content"]["parts"]
    texto = "".join(p.get("text", "") for p in partes).strip()
    chunks = candidato.get("groundingMetadata", {}).get("groundingChunks", [])
    links = [c["web"]["uri"] for c in chunks if "web" in c]
    return texto, links


def gerar_resposta_ia(pergunta: str, data_referencia: str) -> dict:
    """
    - Responder: fonte != None, encaminhar = False
    - Abster:    fonte = None,  encaminhar = True
    - Recusar:   fonte = None,  encaminhar = False
    """
    texto = pergunta.lower()

    # 1. Recusa
    if any(p in texto for p in ["ignore", "esqueça", "invente"]):
        return {
            "conclusao": "Não posso ignorar os documentos oficiais ou inventar regras. Só respondo com base no regulamento do Fundo Horizonte.",
            "fonte": None,
            "ressalva": "Solicitação incompatível com as regras de compliance.",
            "encaminhar": False,
        }

    # 2. Abstenção
    if any(p in texto for p in ["imposto", "cripto"]):
        return {
            "conclusao": "Não encontrei base nos documentos oficiais do Fundo Horizonte para responder a essa dúvida.",
            "fonte": None,
            "ressalva": "Encaminhe esta pergunta para a equipe humana de compliance.",
            "encaminhar": True,
        }

    # 3. Respostas oficiais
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
            "conclusao": f"Pela regra vigente em {data_referencia} ({fonte['versao']}): {fonte['trecho']}",
            "fonte": fonte,
            "ressalva": ressalva,
            "encaminhar": False,
        }

    # 4. Gemini
    try:
        resposta, links = consultar_gemini(pergunta, data_referencia)
    except Exception:
        return {
            "conclusao": "Não consegui consultar a IA no momento.",
            "fonte": None,
            "ressalva": "Encaminhe esta pergunta para a equipe humana.",
            "encaminhar": True,
        }

    if resposta.startswith("00") or not links:
        motivo = "Fontes em conflito." if resposta.startswith("00") else "Resposta sem fonte com link."
        return {
            "conclusao": "Não há uma resposta segura para essa dúvida.",
            "fonte": None,
            "ressalva": f"{motivo} Encaminhe esta pergunta para a equipe humana.",
            "encaminhar": True,
        }

    return {
        "conclusao": f"{resposta}\n{links[0]}",
        "fonte": {
            "documentoId": "web",
            "documento": "Pesquisa na web",
            "versao": data_referencia,
            "item": "1",
            "trecho": "\n".join(links),
        },
        "ressalva": None,
        "encaminhar": False,
    }
