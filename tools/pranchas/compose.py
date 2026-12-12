"""Monta as pranchas padronizadas (2400x1500) dos projetos a partir dos prints.

Linguagem do portfólio: fundo Tinta com retícula de pontos sutil, marcas de corte
nos cantos, rótulos mono (projeto / número / tela) e a interface em moldura
de navegador, janela ou celular, com sombra.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

CAP = Path(__file__).resolve().parent
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
W, H = 2400, 1500
INK = (6, 7, 10)
PAPER = (238, 235, 228)
MIST = (140, 144, 155)
LINE = (238, 235, 228, 30)

GEIST = "C:/Users/Pichau/AppData/Local/Microsoft/Windows/Fonts/Geist-VariableFont_wght.ttf"
MONO = "C:/Windows/Fonts/CascadiaMono.ttf"


def font(path, size, wght=None):
    f = ImageFont.truetype(path, size)
    if wght:
        try:
            f.set_variation_by_axes([wght])
        except Exception:
            pass
    return f


def background(accent):
    """Tinta + brilho difuso da cor do projeto + retícula + marcas de corte."""
    bg = Image.new("RGB", (W, H), INK)
    glow = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(glow)
    d.ellipse((W * .45, -H * .5, W * 1.35, H * .75), fill=tuple(int(c * .55) for c in accent))
    d.ellipse((-W * .4, H * .55, W * .35, H * 1.6), fill=tuple(int(c * .25) for c in accent))
    glow = glow.filter(ImageFilter.GaussianBlur(260))
    bg = Image.blend(bg, glow, .55)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(30, H, 36):
        for x in range(30, W, 36):
            d.ellipse((x - 1.4, y - 1.4, x + 1.4, y + 1.4), fill=(238, 235, 228, 16))
    m, L = 56, 34
    for cx, cy, sx, sy in ((m, m, 1, 1), (W - m, m, -1, 1), (m, H - m, 1, -1), (W - m, H - m, -1, -1)):
        d.line((cx, cy, cx + L * sx, cy), fill=(238, 235, 228, 90), width=2)
        d.line((cx, cy, cx, cy + L * sy), fill=(238, 235, 228, 90), width=2)
    bg = bg.convert("RGBA")
    bg.alpha_composite(ov)
    return bg


def labels(img, left, right, accent, foot=None):
    d = ImageDraw.Draw(img)
    f = font(MONO, 26)
    x, y = 112, 96
    d.rectangle((x, y + 8, x + 14, y + 22), fill=accent)
    d.text((x + 32, y), left.upper(), font=f, fill=PAPER)
    tw = d.textlength(right.upper(), font=f)
    d.text((W - 112 - tw, y), right.upper(), font=f, fill=MIST)
    if foot:
        d.text((112, H - 96 - 26), foot.upper(), font=font(MONO, 22), fill=MIST)


def rounded(im, r):
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    out = im.convert("RGBA")
    out.putalpha(mask)
    return out


def shadow_paste(base, im, xy, r=22, blur=60, alpha=170, dy=30):
    x, y = xy
    sh = Image.new("RGBA", (im.width + blur * 4, im.height + blur * 4), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((blur * 2, blur * 2 + dy, blur * 2 + im.width, blur * 2 + im.height + dy), r, fill=(0, 0, 0, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(sh, (int(x - blur * 2), int(y - blur * 2)))
    base.alpha_composite(im, (int(x), int(y)))


def browser(shot, width, url):
    """Moldura de navegador em vidro escuro."""
    s = Image.open(shot).convert("RGB")
    s = s.resize((width, round(s.height * width / s.width)), Image.LANCZOS)
    bar = 58
    fr = Image.new("RGBA", (width, s.height + bar), (22, 24, 30, 255))
    d = ImageDraw.Draw(fr)
    for i, c in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))):
        d.ellipse((24 + i * 30, 21, 40 + i * 30, 37), fill=c)
    pw = min(560, width - 260)
    px = (width - pw) // 2
    d.rounded_rectangle((px, 14, px + pw, 44), 15, fill=(36, 39, 47))
    f = font(MONO, 18)
    tw = d.textlength(url, font=f)
    d.text((px + (pw - tw) / 2, 18), url, font=f, fill=(170, 174, 184))
    fr.paste(s, (0, bar))
    d.line((0, bar - 1, width, bar - 1), fill=(255, 255, 255, 22))
    fr = rounded(fr, 18)
    ImageDraw.Draw(fr).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), 18, outline=(255, 255, 255, 34), width=2)
    return fr


def window(shot, width):
    """App desktop: a captura já traz a barra de título; só borda e cantos."""
    s = Image.open(shot).convert("RGB")
    s = s.resize((width, round(s.height * width / s.width)), Image.LANCZOS)
    fr = rounded(s, 14)
    ImageDraw.Draw(fr).rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), 14, outline=(255, 255, 255, 40), width=2)
    return fr


def phone(shot, height):
    s = Image.open(shot).convert("RGB")
    bez = round(height * .022)
    sh = height - bez * 2
    s = s.resize((round(s.width * sh / s.height), sh), Image.LANCZOS)
    fr = Image.new("RGBA", (s.width + bez * 2, height), (18, 19, 24, 255))
    fr = rounded(fr, round(height * .075))
    fr.alpha_composite(rounded(s, round(height * .06)), (bez, bez))
    d = ImageDraw.Draw(fr)
    d.rounded_rectangle((0, 0, fr.width - 1, fr.height - 1), round(height * .075), outline=(255, 255, 255, 50), width=3)
    iw = round(fr.width * .28)
    d.rounded_rectangle(((fr.width - iw) // 2, bez + 14, (fr.width + iw) // 2, bez + 14 + round(height * .03)), 20, fill=(0, 0, 0))
    return fr


def save(img, name):
    from boards import export
    export(img, OUT, name)


def crop_top(shot, h_ratio):
    """Prints de celular: usa só a parte de cima (um viewport)."""
    return shot


# ---------------- Analytica (produto publicado) ----------------
def analytica():
    A = CAP / "analytica"
    acc = (98, 92, 255)
    url = "projeto-analytica.vercel.app"
    tag = "Analytica · produto publicado"

    img = background(acc); labels(img, tag + " / 01", "Visão geral", acc, "React · TypeScript · Supabase · Vercel")
    shadow_paste(img, browser(A / "d02-visao-geral.png", 1700, url), (130, 250))
    ph = phone(A / "m02-visao-geral.png", 980)
    shadow_paste(img, ph, (W - 130 - ph.width, 330), r=60)
    save(img, "analytica-site-01-visao-geral")

    pages = [("d01-inicio-vazio", "02", "Importação e onboarding"), ("d03-insights", "03", "Observações automáticas"),
             ("d04-graficos", "04", "Gráficos comparativos"), ("d05-campanhas", "05", "Performance por campanha"),
             ("d07-tema-claro", "06", "Tema claro")]
    for f, n, t in pages:
        img = background(acc); labels(img, f"{tag} / {n}", t, acc)
        fr = browser(A / f"{f}.png", 1800, url)
        shadow_paste(img, fr, ((W - fr.width) // 2, 210))
        save(img, f"analytica-site-{n}-{f.split('-', 1)[1]}")

    img = background(acc); labels(img, tag + " / 07", "Celular", acc)
    phs = [phone(A / f"{m}.png", 1140) for m in ("m01-inicio", "m02-visao-geral", "m03-graficos")]
    gap = 120
    tot = sum(p.width for p in phs) + gap * 2
    x = (W - tot) // 2
    for i, p in enumerate(phs):
        shadow_paste(img, p, (x, 230 + (0 if i == 1 else 40)), r=60)
        x += p.width + gap
    save(img, "analytica-site-07-celular")


# ---------------- Pixbot (app desktop) ----------------
def pixbot():
    P = CAP / "pixbot"
    acc = (124, 77, 255)
    tag = "Pixbot · app desktop"
    img = background(acc); labels(img, tag + " / 01", "Painel", acc, "C# · WPF · .NET 8 · C++")
    big = window(P / "01-painel.png", 1420)
    shadow_paste(img, big, (120, 270))
    s1 = window(P / "11-temas.png", 700); s2 = window(P / "03-finish-lure.png", 700)
    gap = big.height - s1.height - s2.height
    shadow_paste(img, s1, (W - 120 - s1.width, 270))
    shadow_paste(img, s2, (W - 120 - s2.width, 270 + s1.height + gap))
    save(img, "pixbot-01-painel")
    pages = [("02-rotas-e-waypoints", "02", "Rotas e waypoints"), ("03-finish-lure", "03", "Ciclo de caça"),
             ("04-combo-e-revive", "04", "Combo e Revive"), ("05-automações-do-personagem", "05", "Automações"),
             ("07-criaturas-e-shiny", "06", "Criaturas e Shiny"), ("08-monitoramento-e-alertas", "07", "Monitoramento e alertas"),
             ("11-temas", "08", "Sistema de temas")]
    slug = {"02": "rotas", "03": "ciclo-de-caca", "04": "combo-revive", "05": "automacoes", "06": "criaturas", "07": "monitoramento", "08": "temas"}
    for f, n, t in pages:
        img = background(acc); labels(img, f"{tag} / {n}", t, acc)
        fr = window(P / f"{f}.png", 1840)
        shadow_paste(img, fr, ((W - fr.width) // 2, 220))
        save(img, f"pixbot-{n}-{slug[n]}")


# ---------------- Marca mn. (manual) ----------------
def marca():
    M = CAP.parent / "manual"
    for i in range(1, 11):
        save(Image.open(M / f"p{i}.png").convert("RGB"), f"marca-mn-{i:02d}")


if __name__ == "__main__":
    which = sys.argv[2:] or ["analytica", "pixbot", "marca"]
    for w in which:
        globals()[w]()
