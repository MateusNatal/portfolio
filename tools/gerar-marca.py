"""Gera a marca "mn." (Geist 800, Papel sobre Tinta) em SVG e PNG.

Uso: python tools/gerar-marca.py CAMINHO/Geist[wght].ttf [--chrome CAMINHO/chrome.exe]

A fonte é o TTF variável do Geist do repositório oficial do Google Fonts
(github.com/google/fonts, ofl/geist). Baixe numa pasta temporária fora do repo.

Saída em assets/img/:
  favicon.svg            texto convertido em contornos (paths), sem depender de fonte
  favicon-32.png         32x32
  apple-touch-icon.png   180x180
  icon-512.png           512x512
  mn-perfil.png          1080x1080, para foto de perfil (cabe no recorte circular)

Os PNG são desenhados pelo Chrome headless a partir do mesmo SVG (render em
1024 px ou mais e redução com Pillow/LANCZOS para os tamanhos pequenos).
Requer fontTools e Pillow.
"""
import argparse
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "assets/img"
CHROME_PADRAO = "C:/Program Files/Google/Chrome/Application/chrome.exe"

TINTA = "#06070A"
PAPEL = "#EEEBE4"
NEVOA = "#8C909B"
CIANO = "#00C8FF"
MAGENTA = "#FF2D96"
TEXTO = "mn."
TRACKING = -0.04  # em, igual ao letter-spacing do .brand


def enxuga(d):
    """Arredonda as coordenadas do path para 1 casa (unidades da fonte)."""
    return re.sub(r"-?\d+\.\d+", lambda m: f"{round(float(m.group()), 1):g}", d)


def contornos(caminho_fonte):
    """Devolve [(nome_glifo, path_svg, x)] em unidades da fonte (y para baixo), largura e bbox."""
    fonte = TTFont(caminho_fonte)
    if "fvar" in fonte:
        fonte = instancer.instantiateVariableFont(fonte, {"wght": 800})
    upm = fonte["head"].unitsPerEm
    cmap = fonte.getBestCmap()
    glifos = fonte.getGlyphSet()
    hmtx = fonte["hmtx"]
    pecas, x = [], 0.0
    bounds = BoundsPen(glifos)
    for i, ch in enumerate(TEXTO):
        nome = cmap[ord(ch)]
        pen = SVGPathPen(glifos)
        # espelha o eixo y (fonte: y para cima; SVG: y para baixo) e desloca em x
        glifos[nome].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        glifos[nome].draw(TransformPen(bounds, (1, 0, 0, -1, x, 0)))
        pecas.append((nome, enxuga(pen.getCommands())))
        x += hmtx[nome][0]
        if i < len(TEXTO) - 1:
            x += TRACKING * upm
    return pecas, bounds.bounds, upm  # bounds: (xmin, ymin, xmax, ymax), y para baixo


def svg_marca(pecas, bbox, tamanho, largura_rel, fundo="full", sombra=True, reticula=False):
    """SVG quadrado de `tamanho` px com a marca centrada ocupando `largura_rel` da largura."""
    xmin, ymin, xmax, ymax = bbox
    w, h = xmax - xmin, ymax - ymin
    esc = tamanho * largura_rel / w
    tx = tamanho / 2 - (xmin + w / 2) * esc
    ty = tamanho / 2 - (ymin + h / 2) * esc
    partes = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {tamanho} {tamanho}" width="{tamanho}" height="{tamanho}">']
    if fundo == "full":
        partes.append(f'<rect width="{tamanho}" height="{tamanho}" fill="{TINTA}"/>')
    elif fundo == "round":
        r = tamanho * 0.22
        partes.append(f'<rect width="{tamanho}" height="{tamanho}" rx="{r:g}" fill="{TINTA}"/>')
    if reticula:
        partes.append(campo_reticula(tamanho))
    g = f'transform="translate({tx:.2f} {ty:.2f}) scale({esc:.5f})"'
    ponto = next(p for n, p in pecas if n in ("period", "."))
    letras = "".join(p for n, p in pecas if n not in ("period", "."))
    if sombra:
        d = 18  # unidades da fonte (~1,8% do em): fora de registro, discreto
        partes.append(f'<g {g}><path transform="translate({-d} {-d * .6:g})" fill="{CIANO}" opacity=".85" d="{ponto}"/>'
                      f'<path transform="translate({d} {d * .6:g})" fill="{MAGENTA}" opacity=".85" d="{ponto}"/></g>')
    partes.append(f'<g {g} fill="{PAPEL}"><path d="{letras}"/><path d="{ponto}"/></g>')
    partes.append("</svg>")
    return "".join(partes)


def campo_reticula(tamanho):
    """Retícula sutil: pontos em Névoa que crescem só perto das bordas."""
    passo = tamanho / 54
    raio_max = passo * 0.42
    c = tamanho / 2
    pontos = []
    n = int(tamanho / passo) + 1
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * passo, (j + .5) * passo
            # distância "quadrada" normalizada (0 no centro, 1 na borda)
            dist = max(abs(x - c), abs(y - c)) / c
            t = min(max((dist - 0.62) / 0.38, 0), 1)
            t = t * t * (3 - 2 * t)
            r = raio_max * t
            if r > 0.35:
                pontos.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}"/>')
    return f'<g fill="{NEVOA}" opacity=".22">{"".join(pontos)}</g>'


def render(chrome, svg, tamanho, destino, final=None):
    with tempfile.TemporaryDirectory() as tmp:
        html = Path(tmp) / "marca.html"
        png = Path(tmp) / "marca.png"
        html.write_text(
            "<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:transparent}"
            "svg{display:block}</style>" + svg, encoding="utf-8")
        subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        f"--screenshot={png}", f"--window-size={tamanho},{tamanho}",
                        "--default-background-color=00000000", "--force-device-scale-factor=1",
                        html.as_uri()], check=True, capture_output=True)
        img = Image.open(png).convert("RGBA")
        if img.size != (tamanho, tamanho):
            img = img.crop((0, 0, tamanho, tamanho))
        if final and final != tamanho:
            img = img.resize((final, final), Image.LANCZOS)
        img.save(destino, optimize=True)
        print(f"{destino.relative_to(RAIZ)} {img.size[0]}x{img.size[1]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("fonte")
    ap.add_argument("--chrome", default=CHROME_PADRAO)
    a = ap.parse_args()

    pecas, bbox, _ = contornos(a.fonte)

    # favicon.svg: contornos, quadrado arredondado, sem sombra (lido a 16–32 px)
    svg_fav = svg_marca(pecas, bbox, 64, .80, fundo="round", sombra=False)
    (SAIDA / "favicon.svg").write_text(svg_fav + "\n", encoding="utf-8")
    print("assets/img/favicon.svg")

    render(a.chrome, svg_marca(pecas, bbox, 1024, .80, fundo="round", sombra=False), 1024,
           SAIDA / "favicon-32.png", final=32)
    render(a.chrome, svg_marca(pecas, bbox, 1024, .68), 1024, SAIDA / "apple-touch-icon.png", final=180)
    render(a.chrome, svg_marca(pecas, bbox, 1024, .68), 1024, SAIDA / "icon-512.png", final=512)
    render(a.chrome, svg_marca(pecas, bbox, 1080, .56, reticula=True), 1080, SAIDA / "mn-perfil.png")


if __name__ == "__main__":
    sys.exit(main())
