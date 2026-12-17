"""Pranchas no padrão do portfólio (fundo Tinta + brilho da cor do projeto + retícula + marcas de corte)
para os projetos de design gráfico, e exportação única (sem recompressão dupla):
X.jpg (reserva, 1600 px, q88) e X-800 / X-1600 / X-2400.webp (q88) direto da imagem em memória.

Uso: python -I boards.py <pasta_originais> <pasta_saida> [projeto ...]
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C   # background, labels, rounded, shadow_paste, font, MONO

MANIFESTO = Path(__file__).resolve().parent / "manifesto.json"

W, H = C.W, C.H
Q = 88
# projetos com pranchas em qualidade maior e com o original exportado como X-full.webp (zoom do estudo de caso)
QUALIDADE = {"mora": 94}
ORIGINAL_ZOOM = {"mora"}
Q_FULL = 95


def export(img, out_dir, name):
    """Uma compressão só, a partir da imagem cheia."""
    out_dir = Path(out_dir)
    im = img.convert("RGB")
    w, h = im.size
    for alvo in (800, 1600, 2400):
        o = im if w <= alvo else im.resize((alvo, round(h * alvo / w)), Image.LANCZOS)
        o.save(out_dir / f"{name}-{alvo}.webp", "WEBP", quality=Q, method=6)
    fb = im if w <= 1600 else im.resize((1600, round(h * 1600 / w)), Image.LANCZOS)
    fb.save(out_dir / f"{name}.jpg", quality=Q, optimize=True, progressive=True)
    print("ok", name, im.size)


def framed(src, max_w=2120, max_h=1060, up=1.8, radius=14):
    im = Image.open(src).convert("RGB")
    s = min(max_w / im.width, max_h / im.height, up)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    fr = C.rounded(im, radius)
    ImageDraw.Draw(fr).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), radius, outline=(255, 255, 255, 34), width=2)
    return fr


def board_variants(src, accent, tag, n, caption, foot=None, widths=(800, 1600, 2400)):
    """Uma prancha por largura final. Fundo e rótulos são desenhados em 2400 e só reduzidos; a arte vai
    do original direto ao tamanho final numa reamostragem só (antes: ampliada 1,8x e reduzida de novo,
    o que borrava as bordas), com nitidez leve quando precisa ampliar."""
    base = C.background(accent)
    C.labels(base, f"{tag} / {n:02d}", caption, accent, foot)
    art0 = Image.open(src).convert("RGB")
    s0 = min(2120 / art0.width, 1060 / art0.height, 1.8)
    out = {}
    for tw in widths:
        k = tw / W
        img = base.resize((tw, round(H * k)), Image.LANCZOS) if tw != W else base.copy()
        s = s0 * k
        art = art0.resize((round(art0.width * s), round(art0.height * s)), Image.LANCZOS) if abs(s - 1) > 1e-3 else art0.copy()
        if s > 1.02:
            art = art.filter(ImageFilter.UnsharpMask(radius=1.0 * s, percent=55, threshold=2))
        r = max(4, round(14 * k))
        fr = C.rounded(art, r)
        ImageDraw.Draw(fr).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), r, outline=(255, 255, 255, 34), width=max(1, round(2 * k)))
        C.shadow_paste(img, fr, ((tw - fr.width) // 2, round(770 * k) - fr.height // 2), r=r, blur=max(8, round(60 * k)), dy=round(30 * k))
        out[tw] = img.convert("RGB")
    return out


def export_variants(v, out_dir, name, q=Q):
    out_dir = Path(out_dir)
    for tw, im in v.items():
        im.save(out_dir / f"{name}-{tw}.webp", "WEBP", quality=q, method=6)
    v[1600].save(out_dir / f"{name}.jpg", quality=q, optimize=True, progressive=True)
    print("ok", name)


def export_full(src, out_dir, name):
    """O original no tamanho em que veio (sem reamostrar), para a visualização ampliada com zoom."""
    Image.open(src).convert("RGB").save(Path(out_dir) / f"{name}-full.webp", "WEBP", quality=Q_FULL, method=6)


def board(src, accent, tag, n, caption, foot=None):
    img = C.background(accent)
    C.labels(img, f"{tag} / {n:02d}", caption, accent, foot)
    fr = framed(src)
    cy = 770
    C.shadow_paste(img, fr, ((W - fr.width) // 2, cy - fr.height // 2))
    return img


# projeto: (cor, rótulo, rodapé da 1ª prancha, [(arquivo, legenda)])
P = {
    "marca-mn": ((0, 221, 255), "Marca pessoal mn.", "Identidade visual · Marca pessoal", [
        ("marca-mn-01", "Capa do manual"), ("marca-mn-02", "Essência"), ("marca-mn-03", "Assinatura"),
        ("marca-mn-04", "Construção"), ("marca-mn-05", "Paleta"), ("marca-mn-06", "Tipografia"),
        ("marca-mn-07", "Linguagem gráfica"), ("marca-mn-08", "Aplicações e consistência"), ("marca-mn-09", "Mockups")]),
    "gabriel-marques": ((52, 92, 210), "Gabriel Marques · identidade visual", "Identidade visual · Web · Produtos", [
        ("gm-capa", "Manual da marca"), ("gm-manual-02", "Apresentação"), ("gm-manual-03", "Símbolo"), ("gm-manual-04", "Paleta de cores"),
        ("gm-manual-05", "Tipografia"), ("gm-manual-06", "Variações e fundos"), ("gm-manual-07", "Área de proteção"), ("gm-manual-08", "Ícones"),
        ("gm-manual-09", "Aplicações"), ("gm-site-inicial", "Site"), ("gm-sala-de-aula", "Sala de aula"), ("gm-manual-10", "Assinatura")]),
    "mix-economia": ((230, 120, 20), "Mix Economia · identidade visual", "Identidade visual", [
        ("mix-economia-capa", "Logotipo"), ("mix-economia-logo-horizontal", "Versões sobre fundos"), ("mix-economia-variacoes", "Variações"),
        ("mix-economia-fachada", "Fachada"), ("mix-economia-loja", "Loja"), ("mix-economia-carrinho", "Carrinho e cestas"),
        ("mix-economia-atendente", "Uniforme"), ("mix-economia-sacolas", "Sacolas")]),
    "haras-conceicao": ((176, 128, 60), "Haras Conceição · identidade visual", "Identidade visual · Produtos", [
        ("haras-identidade-logo", "Logotipo"), ("haras-logo-horizontal", "Versão horizontal"), ("haras-logo-variacoes", "Variações"),
        ("haras-conceicao-placa", "Placa"), ("haras-conceicao-caneca", "Caneca"), ("haras-conceicao-camisa", "Camisa"),
        ("haras-bolsa-viagem", "Bolsa de viagem")]),
    "drogaria-areal-placa": ((40, 160, 90), "Placas de rua · fachadas", "Placas", [
        ("drogaria-areal-placa-mockup", "Drogaria Areal · aplicação"), ("drogaria-areal-placa-arte", "Drogaria Areal · arte"),
        ("drogamaxi-placa-mockup", "Drogamaxi · aplicação"), ("drogamaxi-placa-arte", "Drogamaxi · arte")]),
    "placa-obra-floramar": ((60, 130, 220), "Placa de obra · Floramar", "Placas", [
        ("placa-obra-floramar-mockup", "Aplicação"), ("placa-obra-floramar-arte", "Arte final")]),
    "convite-casamento-lilian": ((200, 150, 120), "Convites de casamento", "Impressos", [
        ("convite-casamento-lilian-mockup", "Mockup"), ("convite-casamento-lilian-arte", "Arte do convite"),
        ("convite-casamento-lilian-cartao", "Cartão"), ("convite-casamento-giullia-mockup", "Giullia & Marco Túlio · mockup"),
        ("convite-casamento-giullia-arte", "Giullia & Marco Túlio · convite"), ("convite-casamento-giullia-cartao", "Giullia & Marco Túlio · cartão")]),
    "cardapios": ((220, 90, 40), "Cardápios · restaurantes", "Impressos", [
        ("cardapio-01-delicias-mockup", "Delícias · mockup"), ("cardapio-02-delicias-capa", "Delícias · capa"),
        ("cardapio-03-delicias-arte", "Delícias · cardápio"), ("cardapio-04-trinity-mockup", "Trinity · mockup"),
        ("cardapio-05-trinity-capa", "Trinity · capa"), ("cardapio-06-trinity-arte", "Trinity · cardápio"),
        ("cardapio-07-toro-mockup", "Toro · mockup"), ("cardapio-08-toro-arte", "Toro · chopp e espetos"),
        ("cardapio-09-toro-arte-2", "Toro · burguer artesanal"), ("cardapio-10-eva-mockup", "Lanches da Eva · mockup"),
        ("cardapio-11-eva-arte", "Lanches da Eva · página 1"), ("cardapio-12-eva-arte-2", "Lanches da Eva · página 2")]),
    "villa-smart-farm": ((90, 170, 70), "Villa Smart Farm", "Impressos", [
        ("villa-farm-folheto-mockup", "Folheto · mockup"), ("villa-farm-folheto", "Folheto"),
        ("villa-farm-instrucoes", "Instruções"), ("villa-farm-logo", "Logotipo")]),
    "mora": ((201, 162, 74), "MORA · skincare vegano", "Identidade visual · Embalagens · IA", [
        ("mora-01-logo", "Logotipo"), ("mora-02-logo-cetim", "Logotipo em cetim"), ("mora-03-conceito", "Conceito MO | RA"),
        ("mora-04-conceito-infografico", "Conceito e atributos"), ("mora-05-paleta", "Paleta de cores"),
        ("mora-06-tipografia", "Tipografia"), ("mora-07-padrao-floral", "Padrão floral geométrico"),
        ("mora-08-padrao-ondas", "Padrão de ondas"), ("mora-09-moodboard-marca", "Moodboard da marca"),
        ("mora-10-kit-caixa", "Kit da linha"), ("mora-11-caixa-fita", "Caixa presente"),
        ("mora-12-caixa-aberta-selo", "Caixa aberta e selo"), ("mora-13-sacola-caixa-presente", "Sacola e caixa com laço"),
        ("mora-14-sacola-e-caixa", "Sacola e caixa"), ("mora-15-sacola", "Sacola"), ("mora-16-toalha-spa", "Toalha"),
        ("mora-17-anuncio-serum", "Anúncio do sérum"), ("mora-18-serum-rosto", "Fotografia com modelo"),
        ("mora-19-serum-cascata", "Sérum facial"), ("mora-20-serum-por-do-sol", "Sérum e caixa"),
        ("mora-21-trio-pedra", "Linha completa"), ("mora-22-ritual", "Ritual de skincare"),
        ("mora-23-linha-luz-dourada", "Hidratante e creme"), ("mora-24-mascara-pedra", "Máscara facial"),
        ("mora-25-fragrancia", "Fotografia de mão"), ("mora-26-piscina", "Fotografia de verão")]),
    "amendoka-embalagens": ((210, 150, 40), "Amendo’Ká · embalagens", "Embalagens", [
        ("amendoka-01-capa", "Linha de rótulos"), ("amendoka-02-rotulo", "Rótulo"), ("amendoka-03-rotulo", "Rótulo"),
        ("amendoka-04-rotulo", "Rótulo")]),
    "trifecta-campanha": ((150, 80, 220), "Trifecta · campanha", "Social media", [
        ("trifecta-variante-1x1", "Feed 1:1"), ("trifecta-variante-3x4", "Feed 3:4"), ("trifecta-variante-a", "Stories · A"),
        ("trifecta-variante-b", "Stories · B"), ("trifecta-variante-c", "Stories · C")]),
}

COPOS = {
    "copos-capa": "Capa", "4play-copo-arte": "4Play · arte", "biri-drink-copo-expo": "Biri Drink · Expo",
    "biri-drink-arte-expo-cordeiro": "Biri Drink · arte Expo Cordeiro", "biri-drink-copos-campanha": "Biri Drink · campanha",
    "biri-drink-arte-provinha": "Biri Drink · arte Provinha", "biri-drink-good-vibes-mockup": "Biri Drink · Good Vibes",
    "biri-drink-good-vibes-arte": "Biri Drink · arte Good Vibes", "copo-mockup-cruzeiro": "Cruzeiro · copo",
    "cruzeiro-arte-copo": "Cruzeiro · arte", "palmeiras-copo-mockup": "Palmeiras · copo", "palmeiras-arte-copo": "Palmeiras · arte",
    "atletico-copo-mockup": "Atlético · copo", "atletico-arte-copo": "Atlético · arte", "fluor-copo-mockup": "Flúor · copo",
    "fluor-arte-copo": "Flúor · arte", "tardezinha-copo-mockup": "Tardezinha · copo", "tardezinha-copo-arte": "Tardezinha · arte",
    "vigora-copo-mockup": "Vigora · copo", "vigora-copo-arte": "Vigora · arte", "wesley-gonzaga-copo-mockup": "Wesley Gonzaga · copo",
    "wesley-gonzaga-arte-copo": "Wesley Gonzaga · arte",
}


def copos_list(data_js):
    import re
    txt = Path(data_js).read_text(encoding="utf-8")
    block = txt[txt.index('"copos"'):]
    i = block.index("images: [")
    block = block[i:block.index("]", i)]
    return [m for m in re.findall(r"portfolio/([^\"]+)\.jpg", block)]


def escala(src):
    """Escala da arte na prancha de 2400 (a mesma conta de board_variants)."""
    w, h = Image.open(src).size
    return w, h, min(2120 / w, 1060 / h, 1.8)


def itens(slug, data_js):
    if slug == "copos":
        return [(f, COPOS.get(f, "Copo")) for f in copos_list(data_js)], ((220, 60, 70), "Copos personalizados", "Produtos")
    acc, tag, foot, items = P[slug]
    return items, (acc, tag, foot)


def fonte(orig, f):
    src = Path(orig) / f"{f}.png"
    return src if src.exists() else Path(orig) / f"{f}.jpg"


def manifesto(orig, which, data_js, path=MANIFESTO):
    """Registra, por imagem, o tamanho do original e a escala aplicada. tools/check-images.mjs lê isto."""
    m = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    for slug in which:
        items, _ = itens(slug, data_js)
        for f, _cap in items:
            w, h, s = escala(fonte(orig, f))
            m[f] = {"origem": [w, h], "escala2400": round(s, 4), "escala1600": round(s * 1600 / W, 4)}
    path.write_text(json.dumps(dict(sorted(m.items())), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def run(orig, out, which, data_js=None):
    for slug in which:
        if slug == "copos":
            files = copos_list(data_js)
            items = [(f, COPOS.get(f, "Copo")) for f in files]
            acc, tag, foot = (220, 60, 70), "Copos personalizados", "Produtos"
        else:
            acc, tag, foot, items = P[slug]
        for i, (f, cap) in enumerate(items, 1):
            src = fonte(orig, f)
            v = board_variants(src, acc, tag, i, cap, foot if i == 1 else None)
            export_variants(v, out, f, QUALIDADE.get(slug, Q))
            if slug in ORIGINAL_ZOOM:
                export_full(src, out, f)


if __name__ == "__main__":
    orig, out = sys.argv[1], sys.argv[2]
    which = sys.argv[3:] or list(P) + ["copos"]
    data_js = Path(out).parents[1] / "js/lib/projects-data.js"
    run(orig, out, which, data_js)
    manifesto(orig, which, data_js)
