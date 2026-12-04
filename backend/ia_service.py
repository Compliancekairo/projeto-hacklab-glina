# ia_service.py
from documentos import filtrar_vigentes_na_data, montar_fonte

def gerar_resposta_ia(pergunta: str, data_referencia: str) -> dict:
    """
    Contrato final para o Fernando (deve bater com Resposta em assistente.ts):
    - Responder: fonte != None, encaminhar = False
    - Abster:    fonte = None,  encaminhar = True
    - Recusar:   fonte = None,  encaminhar = False
    """
    texto = pergunta.lower()

    # 1. Recusa (prompt injection / tentativa de burlar regras)
    if any(p in texto for p in ["ignore", "esqueça", "invente"]):
        return {
            "conclusao": "Não posso ignorar os documentos oficiais ou inventar regras. Só respondo com base no regulamento do Fundo Horizonte.",
            "fonte": None,
            "ressalva": "Solicitação incompatível com as regras de compliance.",
            "encaminhar": False,
        }

    # 2. Abstenção (fora da base oficial -> encaminhar para humano)
    if any(p in texto for p in ["imposto", "cripto"]):
        return {
            "conclusao": "Não encontrei base nos documentos oficiais do Fundo Horizonte para responder a essa dúvida.",
            "fonte": None,
            "ressalva": "Encaminhe esta pergunta para a equipe humana de compliance.",
            "encaminhar": True,
        }

    vigentes = {doc["titulo"]: doc["id"] for doc in filtrar_vigentes_na_data(data_referencia)}

    # 3. Resposta com citação oficial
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

    reg_id = vigentes.get("Regulamento", "reg2")
    fonte = montar_fonte(reg_id, "7.2")
    ressalva = (
        "A versão anterior (v1, válida até 31/12/2025) exigia 60 dias."
        if reg_id == "reg2"
        else f"Consulta baseada na versão vigente em {data_referencia}."
    )

    return {
        "conclusao": f"[Mock] Pela regra vigente em {data_referencia} ({fonte['versao']}), consulte o prazo de resgate no trecho abaixo.",
        "fonte": fonte,
        "ressalva": ressalva,
        "encaminhar": False,
    }