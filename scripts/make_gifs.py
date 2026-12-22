"""Gera os GIFs animados bregas em public/gifs. Uso: python3 scripts/make_gifs.py"""
import colorsys, math, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "gifs")
os.makedirs(OUT, exist_ok=True)

def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def rgb(h):
    r, g, b = colorsys.hsv_to_rgb(h % 1, 1, 1)
    return int(r * 255), int(g * 255), int(b * 255)

def save(name, frames, ms):
    frames[0].save(os.path.join(OUT, name), save_all=True, append_images=frames[1:],
                   duration=ms, loop=0, disposal=2)

# 1) estrela girando
def star(n=16, s=64):
    fr = []
    for i in range(n):
        im = Image.new("RGB", (s, s), (255, 0, 255)); d = ImageDraw.Draw(im)
        pts = []
        for k in range(10):
            r = s * 0.46 if k % 2 == 0 else s * 0.2
            a = math.pi * 2 * k / 10 - math.pi / 2 + i * math.pi * 2 / 5 / n
            pts.append((s / 2 + r * math.cos(a), s / 2 + r * math.sin(a)))
        d.polygon(pts, fill=rgb(i / n), outline=(0, 0, 0))
        fr.append(im)
    return fr
save("star.gif", star(), 60)

# 2) NEW! piscando
fr = []
for i in range(8):
    im = Image.new("RGB", (80, 30), rgb(i / 8)); d = ImageDraw.Draw(im)
    d.text((8, 3), "NEW!", font=font(22), fill=(255, 255, 255) if i % 2 else (255, 0, 0))
    fr.append(im)
save("new.gif", fr, 120)

# 3) barra arco-iris rolando
fr = []
W, H, N = 480, 12, 24
for i in range(N):
    im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
    for x in range(W):
        d.line([(x, 0), (x, H)], fill=rgb((x + i * W / N) / 120))
    fr.append(im)
save("rainbow.gif", fr, 50)

# 4) presente pulando
fr = []
for i in range(12):
    im = Image.new("RGB", (80, 90), (0, 128, 128)); d = ImageDraw.Draw(im)
    y = int(abs(math.sin(i / 12 * math.pi)) * -26) + 30
    d.rectangle([14, y + 24, 66, y + 56], fill=(220, 20, 60), outline=(0, 0, 0))
    d.rectangle([36, y + 24, 44, y + 56], fill=(255, 215, 0))
    d.rectangle([10, y + 14, 70, y + 26], fill=(255, 80, 120), outline=(0, 0, 0))
    d.rectangle([36, y + 14, 44, y + 26], fill=(255, 215, 0))
    d.ellipse([22, y + 2, 40, y + 16], outline=(255, 215, 0), width=3)
    d.ellipse([40, y + 2, 58, y + 16], outline=(255, 215, 0), width=3)
    d.ellipse([20, 80, 60, 88], fill=(0, 90, 90))
    fr.append(im)
save("gift.gif", fr, 70)

# 5) "em construcao" listrado
fr = []
for i in range(8):
    im = Image.new("RGB", (160, 24), (255, 215, 0)); d = ImageDraw.Draw(im)
    for x in range(-40, 200, 24):
        d.polygon([(x + i * 3, 24), (x + 12 + i * 3, 0), (x + 24 + i * 3, 0), (x + 12 + i * 3, 24)], fill=(0, 0, 0))
    d.rectangle([30, 4, 130, 20], fill=(255, 215, 0))
    d.text((34, 4), "SORTEANDO...", font=font(12), fill=(0, 0, 0))
    fr.append(im)
save("construction.gif", fr, 90)
print("ok")
