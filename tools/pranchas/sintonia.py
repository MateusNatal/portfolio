"""Pranchas do Sintonia (player de música full stack), no padrão do Analytica: capa com o logotipo e
telas reais do site publicado em moldura de navegador e de celular.

Uso: python -I tools/pranchas/sintonia.py <pasta_das_capturas> <pasta_saida>

A pasta das capturas tem logo.png e as telas em 2x (computador, 1440x900) e 3x (celular, 390x844):
d01-inicio, d02-artista, d03-busca, d04-musica, d05-biblioteca, m01-inicio, m02-artista, m03-busca.
As telas são só reduzidas (nunca ampliadas) e cada tamanho final sai da prancha cheia de 2400 px.
"""
import sys
from pathlib import Path

SHOTS = Path(sys.argv[1])
OUT = Path(sys.argv[2])
sys.argv = [sys.argv[0], str(OUT)]          # compose.py lê a pasta de saída de argv[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C                          # noqa: E402
import boards as B                           # noqa: E402

ACC = (255, 106, 61)                         # --accent do Sintonia (#ff6a3d)
URL = "mateusnatal.github.io"
TAG = "Sintonia · produto publicado"


def capa():
    img = C.background(ACC)
    C.labels(img, "Sintonia · player de música", "Logotipo", ACC, "Web · Full stack")
    fr = B.framed(SHOTS / "logo.png")
    C.shadow_paste(img, fr, ((C.W - fr.width) // 2, 770 - fr.height // 2))
    B.export(img, OUT, "sintonia-00-capa")


def telas():
    img = C.background(ACC)
    C.labels(img, TAG + " / 01", "Início com o player", ACC, "React · Vite · Node.js · Express · MongoDB")
    C.shadow_paste(img, C.browser(SHOTS / "d01-inicio.png", 1700, URL), (130, 250))
    ph = C.phone(SHOTS / "m01-inicio.png", 980)
    C.shadow_paste(img, ph, (C.W - 130 - ph.width, 330), r=60)
    B.export(img, OUT, "sintonia-01-inicio")

    pages = [("d02-artista", "02", "Página do artista", "artista"), ("d03-busca", "03", "Busca", "busca"),
             ("d04-musica", "04", "Página da música", "musica"), ("d05-biblioteca", "05", "Músicas curtidas", "curtidas")]
    for f, n, t, slug in pages:
        img = C.background(ACC)
        C.labels(img, f"{TAG} / {n}", t, ACC)
        fr = C.browser(SHOTS / f"{f}.png", 1800, URL)
        C.shadow_paste(img, fr, ((C.W - fr.width) // 2, 210))
        B.export(img, OUT, f"sintonia-{n}-{slug}")

    img = C.background(ACC)
    C.labels(img, TAG + " / 06", "Celular", ACC)
    phs = [C.phone(SHOTS / f"{m}.png", 1140) for m in ("m01-inicio", "m02-artista", "m03-busca")]
    gap = 120
    x = (C.W - sum(p.width for p in phs) - gap * 2) // 2
    for i, p in enumerate(phs):
        C.shadow_paste(img, p, (x, 230 + (0 if i == 1 else 40)), r=60)
        x += p.width + gap
    B.export(img, OUT, "sintonia-06-celular")


if __name__ == "__main__":
    capa()
    telas()
