"""Pranchas do MediApp (sistema de consultório médico full stack), no padrão do Sintonia: telas reais
do app em moldura de navegador, com dados fictícios.

Uso: python -I tools/pranchas/mediapp.py <pasta_das_capturas> <pasta_saida>

A pasta das capturas tem as telas em 2x (computador, 1440x900): d01-login, d02-home, d03-medicos,
d04-pacientes, d05-consultas, d07-receitas. As telas são só reduzidas (nunca ampliadas) e cada
tamanho final sai da prancha cheia de 2400 px.
"""
import sys
from pathlib import Path

SHOTS = Path(sys.argv[1])
OUT = Path(sys.argv[2])
sys.argv = [sys.argv[0], str(OUT)]          # compose.py lê a pasta de saída de argv[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C                          # noqa: E402
import boards as B                           # noqa: E402

ACC = (37, 99, 235)                          # azul dos botões do MediApp (#2563eb)
URL = "localhost:3000"
TAG = "MediApp · consultório médico"
STACK = "Next.js · TypeScript · Node.js · Express · MongoDB"


def tela(shot, name, n, caption, foot=None, width=1800):
    img = C.background(ACC)
    C.labels(img, f"{TAG} / {n}" if n else TAG, caption, ACC, foot)
    fr = C.browser(SHOTS / f"{shot}.png", width, URL)
    C.shadow_paste(img, fr, ((C.W - fr.width) // 2, 210))
    B.export(img, OUT, name)


if __name__ == "__main__":
    tela("d01-login", "mediapp-00-capa", None, "Login", STACK, width=1640)
    tela("d02-home", "mediapp-01-inicio", "01", "Painel inicial")
    tela("d05-consultas", "mediapp-02-consultas", "02", "Consultas")
    tela("d04-pacientes", "mediapp-03-pacientes", "03", "Pacientes")
    tela("d07-receitas", "mediapp-04-receitas", "04", "Receitas: upload e PDF")
    tela("d03-medicos", "mediapp-05-medicos", "05", "Médicos")
