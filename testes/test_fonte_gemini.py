"""Confere como a linha FONTE da resposta do Gemini vira citação.
Rodar: python testes/test_fonte_gemini.py (não chama a IA)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))
from ia_service import separar_fonte  # noqa: E402

texto, fonte = separar_fonte("A tarifa é de US$ 10 por operação.\nFONTE: taxas 2.1")
assert texto == "A tarifa é de US$ 10 por operação."
assert fonte["documentoId"] == "taxas" and fonte["item"] == "2.1"

# Variações de formatação que o modelo costuma usar
assert separar_fonte("Vale o Regulamento.\n**FONTE:** faq 3")[1]["item"] == "3"
assert separar_fonte("Texto.\nFONTE: `kyc` item 3.1.")[1]["documentoId"] == "kyc"

# Documento ou item que não existe na base não vira citação
assert separar_fonte("Texto.\nFONTE: inventado 9.9")[1] is None
assert separar_fonte("Texto sem linha de fonte.") == ("Texto sem linha de fonte.", None)

print("separar_fonte: 5/5 ok")
