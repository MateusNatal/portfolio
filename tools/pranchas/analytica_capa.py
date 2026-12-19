"""Capa do Analytica no mesmo padrão da capa do Sintonia: moldura 16:9 de 1884x1060 na prancha de 2400x1500.

O logotipo sai do original em alta (2170x725) e o fundo dele é estendido até preencher a moldura.

Uso: python tools/pranchas/analytica_capa.py <analytica-logo-source.png> <pasta_saida>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
sys.argv = [sys.argv[0], str(OUT)]          # compose.py lê a pasta de saída de argv[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C                          # noqa: E402
import boards as B                           # noqa: E402

ACC = (99, 92, 255)
FUNDO = np.array((0, 3, 27), float)          # azul-noite da capa
FW, FH = 1884, 1060                          # moldura do Sintonia
LOGO = (273, 193, 1946, 541)                 # área do logotipo no original
LARGURA = 1180                               # largura do logotipo na moldura

src = Image.open(SRC).convert("RGB")
m = 40
a = np.asarray(src.crop((LOGO[0] - m, LOGO[1] - m, LOGO[2] + m, LOGO[3] + m)), float)
# o fundo do original (escuro, com ruído) vira a cor lisa da moldura; o logotipo fica intacto
w = np.clip((a.max(axis=2, keepdims=True) - 42) / 40, 0, 1)
logo = Image.fromarray(np.uint8(np.round(a * w + FUNDO * (1 - w))))
k = LARGURA / (LOGO[2] - LOGO[0])
logo = logo.resize((round(logo.width * k), round(logo.height * k)), Image.LANCZOS)
art = Image.new("RGB", (FW, FH), tuple(int(c) for c in FUNDO))
art.paste(logo, ((FW - logo.width) // 2, (FH - logo.height) // 2))
fr = C.rounded(art, 14)
ImageDraw.Draw(fr).rounded_rectangle((0, 0, FW - 1, FH - 1), 14, outline=(255, 255, 255, 34), width=2)

img = C.background(ACC)
C.labels(img, "Analytica · identidade visual", "Logotipo", ACC, "Identidade visual · UI/UX · Web")
C.shadow_paste(img, fr, ((C.W - FW) // 2, 770 - FH // 2))
B.export(img, OUT, "analytica-logo-principal")
