"""Pranchas da MORA: peças avulsas no padrão de boards.py e composições (duplas, stories no iPhone e
carrossel do Instagram) direto sobre o fundo da prancha, como nas telas de celular do MediApp.

Uso: python -I tools/pranchas/mora.py "<pasta Design com IA>" assets/img/portfolio

A pasta Design com IA tem 01_Identidade, 02_Embalagens, 03_Campanha e 06_Certificado. Cada prancha sai
em 800/1600/2400 (qualidade 94) mais X-full.webp para o zoom: o original, nas avulsas, ou a própria
composição em 3840 px.

Os padrões aplicados (01_Identidade/11-padroes-aplicados.png) são um render 3D. Para refazer:
  python -I tools/pranchas/mora-cena/texturas.py "<pasta Design com IA>" <pasta_trabalho>
  node tools/pranchas/mora-cena/servidor.mjs <pasta_trabalho>
  abrir http://localhost:8777/cena.html?w=3840&spp=900 (grava <pasta_trabalho>/render.png)
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
sys.argv = [sys.argv[0], str(OUT)]           # compose.py lê a pasta de saída de argv[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C                          # noqa: E402
import boards as B                           # noqa: E402

ACC = (196, 38, 64)                          # vinho da marca (#5B1F2A) mais aceso: o fundo escurece a cor
TAG = "MORA · skincare vegano"
FOOT = "Identidade visual · Embalagens · IA"
Q = 94
K = 1.6                                      # composições em 3840x2400
W, H = round(C.W * K), round(C.H * K)
BRANCO = (245, 245, 245, 255)

A = {
    "capa": "01_Identidade/02-logo-cetim", "conceito": "01_Identidade/03-conceito",
    "atributos": "01_Identidade/04-conceito-infografico", "paleta": "01_Identidade/05-paleta",
    "tipografia": "01_Identidade/06-tipografia", "moodboard": "01_Identidade/09-moodboard-marca",
    "padroes": "01_Identidade/11-padroes-aplicados",
    "icone": "01_Identidade/10-simbolo-icone",
    "kit": "02_Embalagens/01-kit-caixa", "caixa": "02_Embalagens/02-caixa-fita",
    "aberta": "02_Embalagens/03-caixa-aberta-selo", "sacola": "02_Embalagens/06-sacola",
    "anuncio": "03_Campanha/01-anuncio-serum", "rosto": "03_Campanha/02-serum-rosto",
    "cascata": "03_Campanha/03-serum-cascata", "trio": "03_Campanha/05-trio-pedra",
    "mascara": "03_Campanha/08-mascara-pedra", "mao": "03_Campanha/09-fragrancia",
    "piscina": "03_Campanha/10-piscina", "certificado": "06_Certificado/declaracao-participacao-ebac",
}


def arq(key):
    return SRC / f"{A[key]}.png"


def img(key):
    return Image.open(arq(key)).convert("RGB")


def cobrir(im, w, h, fx=.5):
    """Preenche w x h cortando a sobra; fx = centro horizontal do corte (0 a 1)."""
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = min(max(0, round(im.width * fx - w / 2)), im.width - w)
    y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def prancha(n, caption):
    """O mesmo fundo e os mesmos rótulos de compose.py, em 3840 px (texto redesenhado, não ampliado)."""
    img_ = C.background(ACC).resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(img_)
    f = C.font(C.MONO, round(26 * K))
    x, y = 112 * K, 96 * K
    d.rectangle((x, y + 8 * K, x + 14 * K, y + 22 * K), fill=ACC)
    d.text((x + 32 * K, y), f"{TAG} / {n:02d}".upper(), font=f, fill=C.PAPER)
    tw = d.textlength(caption.upper(), font=f)
    d.text((W - x - tw, y), caption.upper(), font=f, fill=C.MIST)
    return img_


def salvar(im, nome):
    im = im.convert("RGB")
    for w in (800, 1600, 2400):
        o = im.resize((w, round(H * w / W)), Image.LANCZOS)
        o.save(OUT / f"{nome}-{w}.webp", "WEBP", quality=Q, method=6)
        if w == 1600:
            o.save(OUT / f"{nome}.jpg", quality=Q, optimize=True, progressive=True)
    im.save(OUT / f"{nome}-full.webp", "WEBP", quality=Q, method=6)
    print("ok", nome)


def fileira(n, caption, nome, pecas, gap, r, cy=770):
    """Peças lado a lado, centralizadas na área da arte."""
    base = prancha(n, caption)
    x = (W - sum(p.width for p in pecas) - gap * (len(pecas) - 1)) // 2
    for p in pecas:
        C.shadow_paste(base, p, (x, round(cy * K) - p.height // 2), r=r, blur=round(60 * K), dy=round(30 * K))
        x += p.width + gap
    salvar(base, nome)


def cartao(im, r):
    fr = C.rounded(im, r)
    ImageDraw.Draw(fr).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), r, outline=(255, 255, 255, 34), width=3)
    return fr


def dupla(n, caption, nome, chaves):
    ims = [img(k) for k in chaves]
    h = round(min(1060, (2176 - 64) / sum(i.width / i.height for i in ims)) * K)   # até as margens dos rótulos
    ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]
    fileira(n, caption, nome, [cartao(i, round(14 * K)) for i in ims], round(64 * K), round(14 * K))


# ---------- peças de interface ----------

def avatar(size):
    """Símbolo da marca recortado em círculo."""
    s = 4
    im = img("icone").crop((147, 138, 1107, 1098)).resize((size * s, size * s), Image.LANCZOS)
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse((0, 0, im.width - 1, im.height - 1), fill=255)
    im.putalpha(m)
    return im.resize((size, size), Image.LANCZOS)


def icone(nome, s, w=5):
    """Ícones de linha (desenhados em 4x e reduzidos)."""
    import math
    u = s * 4
    im = Image.new("RGBA", (u, u), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    lw = w * 4

    def traco(pts, fechar=False):
        pts = [(x * u, y * u) for x, y in pts]
        if fechar:
            pts = pts + [pts[0], pts[1]]
        d.line(pts, fill=BRANCO, width=lw, joint="curve")

    if nome == "coracao":
        pts = []
        for i in range(120):
            t = i / 120 * 2 * math.pi
            x = 16 * math.sin(t) ** 3
            y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
            pts.append((.5 + x / 37, .47 - y / 37))
        traco(pts, True)
    elif nome == "balao":
        pts = [(.5 + .41 * math.cos(a), .5 + .41 * math.sin(a)) for a in
               (math.radians(70 + i * 320 / 80) for i in range(81))]
        traco(pts + [(.9, .9)], True)
    elif nome == "aviao":
        traco([(.07, .14), (.93, .14), (.5, .9), (.4, .47)], True)
        traco([(.4, .47), (.93, .14)])
    elif nome == "marcador":
        traco([(.2, .08), (.8, .08), (.8, .92), (.5, .64), (.2, .92)], True)
    return im.resize((s, s), Image.LANCZOS)


# ---------- stories no iPhone 18 Pro Max ----------

SW, SH = 1320, 2868           # tela do iPhone 18 Pro Max
MM = 460 / 25.4               # px por mm (460 ppi)
BW, BH = round(78 * MM), round(163.4 * MM)


def story(key, n, total, fx):
    """Tela de um story: mídia 9:16 de cantos arredondados, barra de status e campo de resposta."""
    tela = Image.new("RGBA", (SW, SH), (0, 0, 0, 255))
    mh = round(SW * 16 / 9)
    top = 177
    foto = cobrir(img(key), SW, mh, fx).convert("RGBA")
    ov = Image.new("RGBA", foto.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(340):                     # sombra suave para o texto
        d.line((0, y, SW, y), fill=(0, 0, 0, int(120 * (1 - y / 340) ** 1.5)))
    pad, gap = 30, 10
    seg = (SW - pad * 2 - gap * (total - 1)) / total
    for i in range(total):
        x = pad + i * (seg + gap)
        d.rounded_rectangle((x, 30, x + seg, 37), 4, fill=(255, 255, 255, 240 if i <= n else 95))
    foto.alpha_composite(ov)
    d = ImageDraw.Draw(foto)
    foto.alpha_composite(avatar(104), (36, 66))
    fb, fr = C.font(C.GEIST, 43, 600), C.font(C.GEIST, 43, 400)
    d.text((162, 92), "mora.skincare", font=fb, fill=BRANCO)
    d.text((162 + d.textlength("mora.skincare", font=fb) + 22, 92), "2 h", font=fr, fill=(225, 225, 225, 255))
    tela.alpha_composite(C.rounded(foto.convert("RGB"), 36), (0, top))
    # barra de status
    d = ImageDraw.Draw(tela)
    d.text((150, 62), "9:41", font=C.font(C.GEIST, 52, 600), fill=BRANCO)
    for i in range(4):
        d.rounded_rectangle((SW - 330 + i * 16, 104 - 12 * i - 12, SW - 320 + i * 16, 108), 3, fill=BRANCO)
    d.rounded_rectangle((SW - 235, 70, SW - 160, 108), 12, outline=(160, 160, 160, 255), width=3)
    d.rounded_rectangle((SW - 229, 76, SW - 172, 102), 7, fill=BRANCO)
    d.rounded_rectangle((SW - 155, 83, SW - 150, 95), 2, fill=(160, 160, 160, 255))
    # resposta
    y = top + mh + 42
    d.rounded_rectangle((42, y, SW - 310, y + 132), 66, outline=(120, 120, 120, 255), width=3)
    d.text((94, y + 38), "Enviar mensagem", font=C.font(C.GEIST, 43, 400), fill=BRANCO)
    tela.alpha_composite(icone("coracao", 84, 6), (SW - 260, y + 26))
    tela.alpha_composite(icone("aviao", 76, 6), (SW - 132, y + 30))
    d.rounded_rectangle(((SW - 430) // 2, SH - 38, (SW + 430) // 2, SH - 24), 7, fill=BRANCO)
    # Dynamic Island (menor que a da geração anterior)
    d.rounded_rectangle(((SW - 276) // 2, 42, (SW + 276) // 2, 146), 52, fill=(20, 20, 23, 255))
    d.ellipse((SW // 2 + 74, 76, SW // 2 + 110, 112), fill=(8, 10, 20, 255))
    return tela


def iphone(tela, height):
    """Frente do iPhone 18 Pro Max em bordô, nas medidas da Apple (78 x 163,4 mm)."""
    m = 12                                   # sobra lateral para os botões
    s = 2
    fr = Image.new("RGBA", ((BW + m * 2) * s, BH * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(fr)

    def rr(x0, y0, x1, y1, r, cor):
        d.rounded_rectangle((x0 * s, y0 * s, x1 * s - 1, y1 * s - 1), r * s, fill=cor)

    for y0, y1 in ((560, 680), (800, 1000), (1050, 1250)):              # ação e volume
        rr(m - 9, y0, m + 30, y1, 8, (104, 28, 44, 255))
    for y0, y1 in ((860, 1180), (1800, 2040)):                          # lateral e controle da câmera
        rr(m + BW - 30, y0, m + BW + 9, y1, 8, (104, 28, 44, 255))
    raio = 232
    # alumínio: do reflexo na borda ao bordô profundo junto ao vidro
    tons = [(46, 10, 18), (104, 28, 42), (150, 54, 70), (112, 28, 44), (96, 22, 36), (90, 20, 34),
            (84, 18, 32), (76, 16, 28), (64, 12, 23), (44, 8, 15)]
    for i, cor in enumerate(tons):
        o = i * 2.4
        rr(m + o, o, m + BW - o, BH - o, raio - o, cor + (255,))
    rr(m + 24, 24, m + BW - 24, BH - 24, raio - 24, (0, 0, 0, 255))
    fr = fr.resize((BW + m * 2, BH), Image.LANCZOS)
    x, y = m + (BW - SW) // 2, (BH - SH) // 2
    fr.alpha_composite(C.rounded(tela.convert("RGB"), 186), (x, y))
    return fr.resize((round(fr.width * height / BH), height), Image.LANCZOS)


# ---------- carrossel do Instagram ----------

def post(key, n, total, w=1080):
    """Post do carrossel: perfil, foto 4:5, indicador, ações e a legenda única do carrossel."""
    head, foot = 124, 196
    ih = round(w * 5 / 4)
    c = Image.new("RGBA", (w, head + ih + foot), (0, 0, 0, 255))
    d = ImageDraw.Draw(c)
    c.alpha_composite(avatar(80), (28, 22))
    fb, fr = C.font(C.GEIST, 34, 600), C.font(C.GEIST, 34, 400)
    d.text((128, 42), "mora.skincare", font=fb, fill=BRANCO)
    for i in range(3):
        d.ellipse((w - 72 + i * 16, 58, w - 64 + i * 16, 66), fill=BRANCO)
    c.paste(cobrir(img(key), w, ih), (0, head))
    ov = Image.new("RGBA", c.size, (0, 0, 0, 0))
    o = ImageDraw.Draw(ov)
    tag, ft = f"{n + 1}/{total}", C.font(C.GEIST, 30, 500)
    tw = o.textlength(tag, font=ft)
    o.rounded_rectangle((w - tw - 66, head + 26, w - 26, head + 82), 28, fill=(0, 0, 0, 165))
    o.text((w - tw - 46, head + 35), tag, font=ft, fill=BRANCO)
    c.alpha_composite(ov)
    y = head + ih + 30
    for i, nome in enumerate(("coracao", "balao", "aviao")):
        c.alpha_composite(icone(nome, 60), (28 + i * 88, y))
    c.alpha_composite(icone("marcador", 60), (w - 84, y))
    cx = w // 2 - (total - 1) * 12
    for i in range(total):
        d.ellipse((cx + i * 24 - 7, y + 23, cx + i * 24 + 7, y + 37), fill=(0, 149, 246) if i == n else (110, 110, 110))
    d.text((30, y + 92), "mora.skincare", font=fb, fill=BRANCO)
    d.text((30 + d.textlength("mora.skincare ", font=fb), y + 92), "Beleza que respeita sua natureza.", font=fr, fill=(220, 220, 220))
    return c.convert("RGB")


AVULSAS = [
    (1, "mora-01-capa", "capa", "Logotipo"), (2, "mora-02-conceito", "conceito", "Conceito MO | RA"),
    (3, "mora-03-atributos", "atributos", "Conceito e atributos"), (4, "mora-04-paleta", "paleta", "Paleta de cores"),
    (5, "mora-05-tipografia", "tipografia", "Tipografia"), (6, "mora-06-moodboard", "moodboard", "Moodboard da marca"),
    (9, "mora-09-linha", "trio", "Linha completa"), (12, "mora-12-padroes", "padroes", "Padrões aplicados"),
    (13, "mora-13-certificado", "certificado", "Declaração de participação · EBAC"),
]

if __name__ == "__main__":
    mf = {k: v for k, v in json.loads(B.MANIFESTO.read_text(encoding="utf-8")).items() if not k.startswith("mora-")}
    for n, nome, key, cap in AVULSAS:
        B.export_variants(B.board_variants(arq(key), ACC, TAG, n, cap, FOOT if n == 1 else None), OUT, nome, Q)
        B.export_full(arq(key), OUT, nome)
        w, h, s = B.escala(arq(key))
        mf[nome] = {"origem": [w, h], "escala2400": round(s, 4), "escala1600": round(s * 1600 / C.W, 4)}
    B.MANIFESTO.write_text(json.dumps(dict(sorted(mf.items())), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    dupla(7, "Kit e caixa presente", "mora-07-kit-caixa", ("kit", "caixa"))
    dupla(8, "Caixa aberta e sacola", "mora-08-caixa-sacola", ("aberta", "sacola"))
    telas = (("mascara", .55), ("piscina", .6), ("mao", .5))
    fones = [iphone(story(k, i, len(telas), fx), round(1140 * K)) for i, (k, fx) in enumerate(telas)]
    fileira(10, "Stories no celular", "mora-10-celular", fones, round(110 * K), round(90 * K), cy=800)
    posts = [post(k, i, 3) for i, k in enumerate(("anuncio", "rosto", "cascata"))]
    h = round(1080 * K)
    posts = [cartao(p.resize((round(p.width * h / p.height), h), Image.LANCZOS), round(16 * K)) for p in posts]
    fileira(11, "Carrossel do Instagram", "mora-11-instagram", posts, round(40 * K), round(16 * K), cy=780)
