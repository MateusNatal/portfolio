"""Gera X-800.webp, X-1600.webp e X-2400.webp (qualidade 88, sem ampliar) para cada X.jpg.

Uso: python tools/otimizar-imagens.py [pasta_ou_arquivo ...]
Sem argumentos: assets/img/portfolio e assets/img/sobre-foto.jpg.
Imprime 'nome LARGURAxALTURA' de cada fonte (para width/height no HTML).
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
LARGURAS = (800, 1600, 2400)
PADRAO = [RAIZ / "assets/img/portfolio", RAIZ / "assets/img/sobre-foto.jpg"]


def fontes(alvos):
    for alvo in alvos:
        alvo = Path(alvo)
        if alvo.is_dir():
            yield from sorted(alvo.glob("*.jpg"))
        elif alvo.is_file():
            yield alvo


def processar(src):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        w, h = im.size
        print(f"{src.name} {w}x{h}")
        for alvo in LARGURAS:
            dst = src.with_name(f"{src.stem}-{alvo}.webp")
            if dst.exists() and dst.stat().st_mtime > src.stat().st_mtime:
                continue
            if w > alvo:
                out = im.resize((alvo, round(h * alvo / w)), Image.LANCZOS)
            else:
                out = im
            out.convert("RGB").save(dst, "WEBP", quality=88, method=6)


def main():
    alvos = sys.argv[1:] or PADRAO
    for src in fontes(alvos):
        processar(src)


if __name__ == "__main__":
    main()
