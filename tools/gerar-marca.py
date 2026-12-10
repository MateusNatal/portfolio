"""Gera os arquivos da marca "mn." a partir do vetor oficial do Mateus.

Uso: python tools/gerar-marca.py

O desenho vem do PDF vetorial "mn sem fundo.pdf" / "mn com fundo.pdf" (dez/2026),
convertido para coordenadas SVG (origem no canto superior esquerdo da marca,
78,151 x 25,401 unidades). Cores do arquivo original: letras brancas, ponto
quadrado #00DDFF e fundo #06070A.

Saída em assets/img/:
  marca-mn.svg           marca sem fundo (letras brancas), para uso geral
  favicon.svg            ícone quadrado com cantos arredondados
  favicon-32.png         32x32
  apple-touch-icon.png   180x180
  icon-512.png           512x512
  mn-perfil.png          1080x1080, mesma composição do "mn com fundo.pdf"

Os PNG são rasterizados aqui mesmo (Pillow), com 8x de superamostragem e
redução LANCZOS. Requer só o Pillow.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "assets/img"

FUNDO = "#06070A"
LETRAS = "#FFFFFF"
PONTO = "#00DDFF"
LARGURA, ALTURA = 78.151, 25.401

# letras "m" e "n" (contornos únicos, sem furos) e o ponto quadrado
M = ("M9.125 25.401L9.125 9.314L9.125 9.302L9.125 9.291C9.128 9.055 9.158 8.826 9.214 8.607"
     "C9.529 7.364 10.655 6.444 11.996 6.444C13.553 6.444 14.821 7.685 14.864 9.232"
     "C14.865 9.259 14.865 9.286 14.865 9.314C14.865 9.341 14.865 9.368 14.864 9.395"
     "L14.864 14.694L14.864 25.401L23.989 25.401L23.989 9.314L23.989 9.302L23.989 9.291"
     "C23.992 9.055 24.022 8.826 24.078 8.607L24.078 8.605C24.393 7.363 25.519 6.444 26.859 6.444"
     "C28.430 6.444 29.706 7.707 29.728 9.273C29.728 9.286 29.728 9.300 29.728 9.314"
     "C29.728 9.327 29.728 9.341 29.728 9.354L29.728 14.694L29.728 25.401L38.853 25.401"
     "L38.853 7.455C38.853 3.351 35.525 0.023 31.421 0.023C30.839 0.023 30.272 0.090 29.728 0.216"
     "C26.474 0.974 24.041 3.870 23.989 7.342C23.929 3.289 20.624 0.023 16.558 0.023"
     "C15.975 0.023 15.408 0.090 14.864 0.217C11.592 0.979 9.150 3.904 9.125 7.402"
     "L9.125 7.415L9.125 7.402L7.980 0L0 0L0 25.401Z")
N = ("M41.945 0L41.945 25.401L51.070 25.401L51.070 9.314L51.070 9.302L51.070 9.291"
     "C51.073 9.055 51.103 8.826 51.159 8.607L51.159 8.605C51.474 7.363 52.600 6.444 53.940 6.444"
     "C55.511 6.444 56.787 7.707 56.809 9.273C56.809 9.286 56.809 9.300 56.809 9.314"
     "C56.809 9.327 56.809 9.341 56.809 9.354L56.809 14.694L56.809 25.401L65.934 25.401"
     "L65.934 7.455C65.934 3.351 62.606 0.023 58.502 0.023C57.919 0.023 57.353 0.090 56.809 0.216"
     "C53.555 0.974 51.122 3.870 51.070 7.342C51.070 7.439 51.070 7.298 51.070 7.398L49.925 0Z")
DOT = "M69.026 16.934L78.151 16.934L78.151 25.401L69.026 25.401Z"


def marca_svg(x, y, escala):
    """Grupo SVG com a marca posicionada (x, y) e escalada."""
    return (f'<g transform="translate({x:.3f} {y:.3f}) scale({escala:.5f})">'
            f'<path fill="{LETRAS}" d="{M}{N}"/><path fill="{PONTO}" d="{DOT}"/></g>')


def poligono(d, passos=16):
    """Converte um path só com M/L/C/Z numa lista de pontos (curvas achatadas)."""
    pts, cur = [], (0.0, 0.0)
    for cmd, args in re.findall(r"([MLCZ])([^MLCZ]*)", d):
        v = [float(n) for n in args.split()]
        if cmd in "ML":
            cur = (v[0], v[1]); pts.append(cur)
        elif cmd == "C":
            p0, p1, p2, p3 = cur, (v[0], v[1]), (v[2], v[3]), (v[4], v[5])
            for i in range(1, passos + 1):
                t = i / passos; u = 1 - t
                pts.append((u**3 * p0[0] + 3*u*u*t * p1[0] + 3*u*t*t * p2[0] + t**3 * p3[0],
                            u**3 * p0[1] + 3*u*u*t * p1[1] + 3*u*t*t * p2[1] + t**3 * p3[1]))
            cur = p3
    return pts


def png(lado, largura_marca, raio=0, ss=8):
    """Desenha o ícone quadrado com a marca centralizada (largura relativa ao lado)."""
    S = lado * ss
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    dr.rounded_rectangle((0, 0, S - 1, S - 1), radius=raio * ss, fill=FUNDO)
    k = largura_marca * S / LARGURA
    ox, oy = (S - LARGURA * k) / 2, (S - ALTURA * k) / 2
    for d, cor in ((M, LETRAS), (N, LETRAS), (DOT, PONTO)):
        dr.polygon([(ox + x * k, oy + y * k) for x, y in poligono(d)], fill=cor)
    return img.resize((lado, lado), Image.LANCZOS)


def main():
    (SAIDA / "marca-mn.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {LARGURA} {ALTURA}">'
        f'<path fill="{LETRAS}" d="{M}{N}"/><path fill="{PONTO}" d="{DOT}"/></svg>\n', encoding="utf-8")

    # favicon: marca ocupando 84% da largura para ler bem em 16–32 px
    k = 64 * .84 / LARGURA
    (SAIDA / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'
        f'<rect width="64" height="64" rx="14.08" fill="{FUNDO}"/>'
        + marca_svg((64 - LARGURA * k) / 2, (64 - ALTURA * k) / 2, k) + "</svg>\n", encoding="utf-8")

    png(32, .84, raio=7).save(SAIDA / "favicon-32.png", optimize=True)
    png(180, .62).save(SAIDA / "apple-touch-icon.png", optimize=True)
    png(512, .62).save(SAIDA / "icon-512.png", optimize=True)
    # perfil: mesma proporção do PDF "com fundo" (marca = 55,14% do lado), cabe no recorte circular
    png(1080, LARGURA / 141.7323, ss=4).save(SAIDA / "mn-perfil.png", optimize=True)
    print("ok:", ", ".join(p.name for p in sorted(SAIDA.glob("*")) if p.suffix in (".svg", ".png")))


if __name__ == "__main__":
    main()
