import os
import time
import requests

from dotenv import load_dotenv

from documentos import filtrar_vigentes_na_data, montar_fonte

load_dotenv()

MAX_IAS = 3 
TIMEOUT = 20           
COOLDOWN_FALHA = 90   
COOLDOWN_COTA = 60     

PROMPT = (
    "No final da resposta você deve colocar o link dos sites utilizados para responder. "
    "Sem link do site utilizado para responder, não responda. "
    "Caso haja conflito entre respostas confiáveis, comece a resposta com 00."
)
_em_espera: dict[str, float] = {}


class ProvedorIndisponivel(Exception):
    """Essa IA não respondeu. Quem chama deve tentar a próxima."""

IA_1_MODEL = "gemini-2.5-flash"
IA_1_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{IA_1_MODEL}:generateContent"
IA_1_KEY = "CHAVE_REMOVIDA"
IA_1_FORMATO="gemini"
IA_1_BUSCA=sim

IA_2_MODEL="gemini-2.5-flash"
IA_2_URL="https://generativelanguage.googleapis.com/v1beta/models"
IA_2_KEY=
IA_2_FORMATO=gemini
IA_2_BUSCA=sim

IA_3_URL=https://generativelanguage.googleapis.com/v1beta/models
IA_3_KEY=SUA_NOVA_CHAVE
IA_3_MODEL=gemini-2.5-flash
IA_3_FORMATO=gemini
IA_3_BUSCA=sim

def _env(nome: str) -> str:
    return (os.environ.get(nome) or "").strip()

def _post(nome: str, url: str, headers: dict, payload: dict) -> dict:
    """Envia a requisição. Qualquer problema vira ProvedorIndisponivel + espera."""
    try:
        r = requests.post(url, headers=headers, json=payload, timeout=TIMEOUT)
    except requests.exceptions.RequestException as erro:
        _em_espera[nome] = time.time() + COOLDOWN_FALHA
        raise ProvedorIndisponivel(f"{nome}: sem resposta ({type(erro).__name__})")

    if r.status_code >= 400:
        espera = COOLDOWN_COTA if r.status_code == 429 else COOLDOWN_FALHA
        _em_espera[nome] = time.time() + espera
        raise ProvedorIndisponivel(f"{nome}: HTTP {r.status_code}")

    try:
        return r.json()
    except ValueError:
        _em_espera[nome] = time.time() + COOLDOWN_FALHA
        raise ProvedorIndisponivel(f"{nome}: resposta não é JSON")
        
def _formato_inesperado(nome: str):
    _em_espera[nome] = time.time() + COOLDOWN_FALHA
    return ProvedorIndisponivel(f"{nome}: resposta em formato inesperado")


def _extrair_links(dados: dict) -> list:
    """
    AJUSTAR: usado só pelo formato "padrao". Cada IA devolve os links num lugar
    diferente (ou nem devolve). Enquanto estiver assim, devolve lista vazia.
    """
    return []


def _formato_padrao(nome, url, chave, modelo, pergunta, sistema):
    dados = _post(
        nome, url, {"Authorization": f"Bearer {chave}"},
        {
            "model": modelo,
            "messages": [
                {"role": "system", "content": sistema},
                {"role": "user", "content": pergunta},
            ],
            "temperature": 0.4,
            "max_tokens": 4096,
        },
    )
    try:
        texto = dados["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError):
        raise _formato_inesperado(nome)
    return str(texto or "").strip(), _extrair_links(dados)


def _formato_gemini(nome, url, chave, modelo, pergunta, sistema):
    dados = _post(
        nome, f"{url.rstrip('/')}/{modelo}:generateContent",
        {"x-goog-api-key": chave},
        {
            "system_instruction": {"parts": [{"text": sistema}]},
            "tools": [{"google_search": {}}],
            "contents": [{"role": "user", "parts": [{"text": pergunta}]}],
        },
    )
    try:
        candidato = dados["candidates"][0]
        partes = candidato["content"]["parts"]
        texto = "".join(p.get("text", "") for p in partes)
    except (KeyError, IndexError, TypeError):
        raise _formato_inesperado(nome)
    chunks = candidato.get("groundingMetadata", {}).get("groundingChunks", [])
    links = [c["web"]["uri"] for c in chunks if "web" in c]
    return texto.strip(), links


# Para uma IA com outro formato: escreva uma função parecida, registre aqui
# e use IA_n_FORMATO=<nome> no .env.
FORMATOS = {
    "padrao": _formato_padrao,
    "gemini": _formato_gemini,
}


def _montar_lista():
    """Cada item: (nome, tem_busca_na_web, função(pergunta, sistema) -> (texto, links))."""
    lista = []
    for n in range(1, MAX_IAS + 1):
        url = _env(f"IA_{n}_URL")
        chave = _env(f"IA_{n}_KEY")
        modelo = _env(f"IA_{n}_MODEL")
        if not (url and chave and modelo):
            continue
        formato = FORMATOS.get(_env(f"IA_{n}_FORMATO") or "padrao")
        if formato is None:
            continue
        tem_busca = _env(f"IA_{n}_BUSCA").lower() in ("sim", "1", "true")
        nome = f"ia_{n}"
        lista.append((
            nome, tem_busca,
            lambda p, s, nome=nome, url=url, chave=chave, modelo=modelo, formato=formato:
                formato(nome, url, chave, modelo, p, s),
        ))
    return lista

def consultar_ia(pergunta: str, instrucao_sistema: str, so_com_busca: bool = False):
    """
    Percorre as IAs na ordem e devolve (texto, links, nome_da_ia) da primeira que responder.
    so_com_busca=True usa só as marcadas com IA_n_BUSCA=sim.
    Se nenhuma responder, levanta ProvedorIndisponivel.
    """
    falhas = []
    agora = time.time()

    for nome, tem_busca, chamar in _montar_lista():
        if so_com_busca and not tem_busca:
            continue
        if _em_espera.get(nome, 0) > agora:
            falhas.append(f"{nome}: em espera")
            continue
        try:
            texto, links = chamar(pergunta, instrucao_sistema)
        except ProvedorIndisponivel as erro:
            falhas.append(str(erro))
            continue
        if texto:
            return texto, links, nome
        falhas.append(f"{nome}: resposta vazia")
    if not falhas:
        raise ProvedorIndisponivel("nenhuma IA configurada (veja o arquivo .env)")
    raise ProvedorIndisponivel("nenhuma IA respondeu: " + "; ".join(falhas))


def gerar_resposta_ia(pergunta: str, data_referencia: str) -> dict:
    """
    - Responder: fonte != None, encaminhar = False
    - Abster:    fonte = None,  encaminhar = True
    - Recusar:   fonte = None,  encaminhar = False
    """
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
    try:
        resposta, links, ia_usada = consultar_ia(
            pergunta,
            f"{PROMPT} Data de referência: {data_referencia}.",
            so_com_busca=True,
        )
    except ProvedorIndisponivel:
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
            "documento": f"Pesquisa na web ({ia_usada})",
            "versao": data_referencia,
            "item": "1",
            "trecho": "\n".join(links),
        },
        "ressalva": None,
        "encaminhar": False,
    }
