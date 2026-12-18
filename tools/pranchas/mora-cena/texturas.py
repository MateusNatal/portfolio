"""Prepara as texturas da cena dos padrões da MORA (cena.html).
Uso: python -I texturas.py "<pasta Design com IA>" <pasta_trabalho>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageFilter

src, out = Path(sys.argv[1]) / "01_Identidade", Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
# floral: 3 x 5 repetições exatas entre os nós do desenho, para emendar sem costura
f = Image.open(src / "07-padrao-floral.png").convert("RGB").crop((87, 97, 934, 1494)).resize((1024, 1690), Image.LANCZOS)
# tira a variação lenta de luz da foto, que marcaria cada repetição
lento = np.asarray(f.filter(ImageFilter.GaussianBlur(90)), float)
f = Image.fromarray(np.clip(np.asarray(f, float) * lento.mean((0, 1)) / lento, 0, 255).astype("uint8"))
f.save(out / "floral.png")
r = f.split()[0]                              # filete metálico = mais claro que a vizinhança
m = ImageChops.subtract(r, r.filter(ImageFilter.GaussianBlur(14))).point(lambda v: min(255, max(0, (v - 12) * 7)))
m.filter(ImageFilter.GaussianBlur(.7)).save(out / "floral-m.png")
Image.open(src / "08-padrao-ondas.png").convert("RGB").save(out / "ondas.png")
logo = Image.open(src / "01-logo.png").convert("RGB").split()[1].point(lambda v: min(255, max(0, (v - 40) * 2)))
box = logo.point(lambda v: 255 if v > 90 else 0).getbbox()
logo = logo.crop(box)
print("logo", box, logo.size)
# logotipo em quadro 2:1.. com folga; e só o símbolo (parte de cima)
q = Image.new("L", (1024, 1024), 0)
w = 900
l = logo.resize((w, round(logo.height * w / logo.width)), Image.LANCZOS)
q.paste(l, ((1024 - w) // 2, (1024 - l.height) // 2))
q.save(out / "logo.png")
rows = [max(logo.crop((0, y, logo.width, y + 1)).tobytes()) for y in range(logo.height)]
fim = next(y for y in range(20, logo.height) if rows[y] < 40)
s = logo.crop((0, 0, logo.width, fim))
s = s.crop(s.point(lambda v: 255 if v > 90 else 0).getbbox())
q = Image.new("L", (1024, 1024), 0)
s = s.resize((900, round(s.height * 900 / s.width)), Image.LANCZOS)
q.paste(s, (62, (1024 - s.height) // 2))
q.save(out / "simbolo.png")
print("simbolo", s.size)
