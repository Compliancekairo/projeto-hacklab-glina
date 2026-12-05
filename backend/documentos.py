# documentos.py

DOCUMENTOS = [
    {
        "id": "reg1",
        "titulo": "Regulamento",
        "versao": "v1",
        "inicio": "2024-01-01",
        "fim": "2025-12-31",
        "status": "revogado",
        "itens": [
            {"numero": "7.1", "texto": "O cotista solicita o resgate pelo canal oficial do fundo."},
            {"numero": "7.2", "texto": "O resgate é permitido após 60 (sessenta) dias contados da data da aplicação."},
            {"numero": "7.3", "texto": "O valor do resgate é pago em até 5 (cinco) dias úteis."},
        ],
    },
    {
        "id": "reg2",
        "titulo": "Regulamento",
        "versao": "v2",
        "inicio": "2026-01-01",
        "fim": None,
        "status": "vigente",
        "itens": [
            {"numero": "7.1", "texto": "O cotista solicita o resgate pelo canal oficial do fundo."},
            {"numero": "7.2", "texto": "A solicitação de resgate pode ser feita a partir de 30 (trinta) dias contados da data da aplicação."},
            {"numero": "7.3", "texto": "O valor do resgate é pago em até 5 (cinco) dias úteis."},
            {"numero": "7.4", "texto": "As taxas incidentes seguem a Tabela de Taxas vigente."},
        ],
    },
    {
        "id": "reg3",
        "titulo": "Regulamento",
        "versao": "v3",
        "inicio": "2027-07-01",
        "fim": None,
        "status": "futuro",
        "itens": [
            {"numero": "7.2", "texto": "A solicitação de resgate pode ser feita a partir de 15 (quinze) dias contados da data da aplicação."},
        ],
    },
    {
        "id": "faq",
        "titulo": "FAQ aprovado",
        "versao": "v1",
        "inicio": "2026-01-01",
        "fim": None,
        "status": "vigente",
        "itens": [
            {"numero": "1", "texto": "Quando posso pedir o resgate? A partir de 30 dias da aplicação, conforme o Regulamento v2, item 7.2."},
            {"numero": "2", "texto": "A tarifa é cobrada em qual moeda? Em dólares, conforme a Tabela de Taxas, item 2.1."},
            {"numero": "3", "texto": "Se a FAQ e o Regulamento disserem coisas diferentes, qual vale? O Regulamento vigente prevalece sobre a FAQ."},
        ],
    },
    {
        "id": "taxas",
        "titulo": "Tabela de taxas",
        "versao": "v1",
        "inicio": "2026-01-01",
        "fim": None,
        "status": "vigente",
        "itens": [
            {"numero": "2.1", "texto": "Tarifa de US$ 10 (dez dólares) por operação."},
            {"numero": "2.2", "texto": "Não há taxa de manutenção da conta."},
        ],
    },
    {
        "id": "kyc",
        "titulo": "Política KYC",
        "versao": "v1",
        "inicio": "2026-01-01",
        "fim": None,
        "status": "vigente",
        "itens": [
            {"numero": "3.1", "texto": "São documentos obrigatórios: ficha cadastral, comprovante de endereço e declaração de origem dos recursos."},
            {"numero": "3.2", "texto": "Cadastros incompletos impedem novas aplicações."},
        ],
    },
]


def achar_documento(doc_id: str) -> dict | None:
    return next((d for d in DOCUMENTOS if d["id"] == doc_id), None)


def montar_fonte(doc_id: str, numero_item: str) -> dict | None:
    """Busca automaticamente título, versão e trecho exatos do documento."""
    doc = achar_documento(doc_id)
    if not doc:
        return None
    item = next((i for i in doc["itens"] if i["numero"] == numero_item), None)
    if not item:
        return None
    return {
        "documentoId": doc["id"],
        "documento": doc["titulo"],
        "versao": doc["versao"],
        "item": item["numero"],
        "trecho": item["texto"],
    }


def filtrar_vigentes_na_data(data_referencia: str) -> list[dict]:
    """Retorna os documentos válidos na data consultada (AAAA-MM-DD)."""
    vigentes = []
    for doc in DOCUMENTOS:
        comecou = doc["inicio"] <= data_referencia
        ainda_vale = doc["fim"] is None or data_referencia <= doc["fim"]
        if comecou and ainda_vale:
            vigentes.append(doc)

    # Se houver mais de uma versão do mesmo título (ex: reg2 e reg3 após 2027-07-01),
    # mantém apenas a de data de início mais recente.
    por_titulo = {}
    for doc in vigentes:
        atual = por_titulo.get(doc["titulo"])
        if not atual or doc["inicio"] > atual["inicio"]:
            por_titulo[doc["titulo"]] = doc

    return list(por_titulo.values())