"""Builds the English share cards (public/tarjeta-en.jpg and public/tarjeta-musica-en.jpg) from
their Gemini sources in this folder. Usage, from the repo root: python docs/tarjeta-social/tarjetas-en.py

Slack often shows a link preview as a small thumbnail cropped to the centre square of the card, so
the title and Angie must fit in the middle 630x630 of the 1200x630 card. The home card's title came
out too wide, and asking Gemini to shrink it made it bigger, so this script pulls the camera back:
the picture is scaled down and the new margin is the same landscape, mirrored and blurred, which
reads as out-of-focus scenery.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageOps

AQUI = Path(__file__).parent
PUBLIC = AQUI.parent.parent / "public"
ANCHO, ALTO = 1200, 630


def recortar(fuente: Path) -> Image.Image:
    im = Image.open(fuente).convert("RGB")
    w, h = im.size
    alto = round(w * ALTO / ANCHO)
    arriba = (h - alto) // 2
    return im.crop((0, arriba, w, arriba + alto)).resize((ANCHO, ALTO), Image.LANCZOS)


def alejar(tarjeta: Image.Image, escala: float) -> Image.Image:
    w, h = round(ANCHO * escala), round(ALTO * escala)
    chica = tarjeta.resize((w, h), Image.LANCZOS)
    x, y = (ANCHO - w) // 2, (ALTO - h) // 2
    espejo = ImageOps.mirror(chica)
    volteada = ImageOps.flip(chica)
    ambas = ImageOps.flip(espejo)
    mosaico = Image.new("RGB", (w * 3, h * 3))
    for fila, piezas in enumerate([[ambas, volteada, ambas], [espejo, chica, espejo], [ambas, volteada, ambas]]):
        for col, pieza in enumerate(piezas):
            mosaico.paste(pieza, (col * w, fila * h))
    fondo = mosaico.crop((w - x, h - y, w - x + ANCHO, h - y + ALTO)).filter(ImageFilter.GaussianBlur(6))
    mascara = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mascara).rectangle((14, 14, w - 15, h - 15), fill=255)
    fondo.paste(chica, (x, y), mascara.filter(ImageFilter.GaussianBlur(10)))
    return fondo


def guardar(im: Image.Image, nombre: str) -> None:
    im.save(PUBLIC / nombre, quality=88, optimize=True, progressive=True)


guardar(alejar(recortar(AQUI / "tarjeta-en-fuente.webp"), 0.86), "tarjeta-en.jpg")
guardar(recortar(AQUI / "tarjeta-musica-en-fuente.webp"), "tarjeta-musica-en.jpg")
