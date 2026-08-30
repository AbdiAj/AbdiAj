"""Procedural placeholder photography for the demo catalogue.

These are generated illustrations, not photographs: they give the storefront
a coherent, on-brand look before the owner uploads real product shots through
Django Admin. Every image here is replaceable from the admin without touching
any code.
"""
from __future__ import annotations

import math
import random
from io import BytesIO

from PIL import Image, ImageChops, ImageDraw, ImageFilter

SS = 3  # supersampling factor for smooth edges

STUDIO_TOP = (240, 236, 230)
STUDIO_BOTTOM = (223, 215, 205)

LEATHERS = {
    "clay": ((205, 184, 162), (139, 117, 97)),
    "tan": ((196, 132, 76), (116, 66, 32)),
    "beige": ((216, 203, 187), (155, 138, 120)),
    "mocha": ((112, 80, 64), (48, 31, 24)),
    "olive": ((94, 104, 80), (38, 45, 33)),
    "chestnut": ((134, 88, 60), (63, 37, 24)),
    "black": ((80, 76, 73), (22, 21, 20)),
    "caramel": ((190, 130, 70), (105, 64, 28)),
    "espresso": ((86, 61, 47), (33, 21, 16)),
    "sand": ((224, 210, 192), (166, 148, 128)),
    "burgundy": ((122, 58, 56), (54, 22, 24)),
}

HARDWARE = ((206, 178, 120), (150, 120, 68))


# ----------------------------------------------------------------- primitives
def linear_gradient(size, top, bottom, angle=90):
    """A smooth two-stop gradient. `angle` 90 = vertical, 0 = horizontal."""
    width, height = size
    span = int(math.hypot(width, height) * 1.6) + 2
    base = Image.new("RGB", (1, 256))
    pixels = base.load()
    for y in range(256):
        t = y / 255
        pixels[0, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    grad = base.resize((span, span), Image.BICUBIC)
    if angle % 180 != 90:
        grad = grad.rotate(90 - angle, resample=Image.BICUBIC, expand=False)
    left = (span - width) // 2
    upper = (span - height) // 2
    return grad.crop((left, upper, left + width, upper + height))


def round_corners(mask, radius):
    """Soften a polygon mask's corners by blurring then re-thresholding."""
    if radius < 1:
        return mask
    return mask.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: 255 if v > 127 else 0)


def shape_fill(canvas, mask, top, bottom, angle=100):
    canvas.paste(linear_gradient(canvas.size, top, bottom, angle), (0, 0), mask)


def soft_shadow(canvas, box, blur, opacity=70, colour=(60, 48, 40)):
    layer = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(layer).ellipse(box, fill=opacity)
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    canvas.paste(Image.new("RGB", canvas.size, colour), (0, 0), layer)


def add_highlight(canvas, mask, box, strength=54):
    layer = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(layer).ellipse(box, fill=strength)
    layer = layer.filter(ImageFilter.GaussianBlur(box[2] // 6 or 8))
    layer = ImageChops.multiply(layer, mask)
    canvas.paste(Image.new("RGB", canvas.size, (255, 250, 244)), (0, 0), layer)


def add_shade(canvas, mask, box, strength=60, colour=(24, 16, 12)):
    layer = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(layer).ellipse(box, fill=strength)
    layer = layer.filter(ImageFilter.GaussianBlur(max(box[2] // 6, 8)))
    layer = ImageChops.multiply(layer, mask)
    canvas.paste(Image.new("RGB", canvas.size, colour), (0, 0), layer)


def grain(image, amount=5, seed=7):
    rng = random.Random(seed)
    width, height = image.size
    noise = Image.new("L", (width // 2 or 1, height // 2 or 1))
    noise.putdata([128 + rng.randint(-amount, amount) for _ in range(noise.width * noise.height)])
    noise = noise.resize(image.size, Image.BILINEAR)
    return ImageChops.overlay(image, Image.merge("RGB", (noise, noise, noise)))


def vignette(image, strength=48):
    width, height = image.size
    mask = Image.new("L", (width, height), 0)
    draw = ImageDraw.Draw(mask)
    inset = int(min(width, height) * 0.06)
    draw.ellipse((-inset, -inset, width + inset, height + inset), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(min(width, height) // 6))
    dark = Image.new("RGB", (width, height), (0, 0, 0))
    return Image.composite(image, Image.blend(image, dark, strength / 255), mask)


# ---------------------------------------------------------------- bag shapes
def _body_mask(size, style, box):
    """Silhouette of a bag body drawn into an L mask."""
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    x0, y0, x1, y1 = box
    width = x1 - x0
    height = y1 - y0
    radius = 0

    if style == "crescent":
        draw.ellipse((x0, y0 - height * 0.34, x1, y1), fill=255)
        cut = Image.new("L", size, 0)
        ImageDraw.Draw(cut).ellipse(
            (x0 + width * 0.10, y0 - height * 1.30, x1 - width * 0.10, y0 + height * 0.10), fill=255
        )
        mask = ImageChops.subtract(mask, cut)
    elif style == "tote":
        draw.polygon(
            [(x0 + width * 0.035, y0), (x1 - width * 0.035, y0), (x1, y1), (x0, y1)], fill=255
        )
        radius = width * 0.045
    elif style == "baguette":
        draw.polygon(
            [(x0 + width * 0.02, y0), (x1, y0), (x1 - width * 0.03, y1), (x0, y1)], fill=255
        )
        radius = height * 0.30
    elif style == "woven":
        draw.rectangle((x0, y0, x1, y1), fill=255)
        radius = width * 0.035
    elif style == "pouch":
        draw.polygon([(x0 + width * 0.10, y0), (x1 - width * 0.10, y0),
                      (x1, y0 + height * 0.52), (x1 - width * 0.14, y1),
                      (x0 + width * 0.14, y1), (x0, y0 + height * 0.52)], fill=255)
        radius = width * 0.16
    else:  # top_handle - structured trapezoid with a soft base
        draw.polygon(
            [(x0 + width * 0.045, y0), (x1 - width * 0.045, y0), (x1, y1), (x0, y1)], fill=255
        )
        radius = width * 0.05

    return round_corners(mask, radius)


def _draw_weave(canvas, mask, box, top, bottom):
    """Basket-weave strips for the woven crossbody."""
    x0, y0, x1, y1 = box
    width, height = x1 - x0, y1 - y0
    cols, rows = 4, 3
    cell_w, cell_h = width / cols, height / rows
    layer = Image.new("L", canvas.size, 0)
    draw = ImageDraw.Draw(layer)
    pad = cell_w * 0.055
    for row in range(rows):
        for col in range(cols):
            cx0 = x0 + col * cell_w + pad
            cy0 = y0 + row * cell_h + pad
            draw.rounded_rectangle((cx0, cy0, cx0 + cell_w - 2 * pad, cy0 + cell_h - 2 * pad),
                                   radius=int(cell_w * 0.16), fill=255)
    layer = ImageChops.multiply(layer, mask)
    edge = layer.filter(ImageFilter.GaussianBlur(cell_w * 0.05))
    shade = ImageChops.subtract(mask, edge)
    canvas.paste(Image.new("RGB", canvas.size, tuple(max(0, c - 22) for c in bottom)), (0, 0),
                 shade.point(lambda v: int(v * 0.7)))
    highlight = Image.new("L", canvas.size, 0)
    hdraw = ImageDraw.Draw(highlight)
    for row in range(rows):
        for col in range(cols):
            cx0 = x0 + col * cell_w + pad
            cy0 = y0 + row * cell_h + pad
            hdraw.rounded_rectangle((cx0, cy0, cx0 + cell_w - 2 * pad, cy0 + cell_h * 0.42),
                                    radius=int(cell_w * 0.16), fill=34)
    highlight = ImageChops.multiply(highlight.filter(ImageFilter.GaussianBlur(cell_w * 0.12)), mask)
    canvas.paste(Image.new("RGB", canvas.size, (255, 248, 238)), (0, 0), highlight)


def _draw_hardware(canvas, box, style, scale):
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    width, height = x1 - x0, y1 - y0
    cx = (x0 + x1) / 2
    gold = HARDWARE[0]
    dark_gold = HARDWARE[1]

    if style in ("top_handle", "tote"):
        clasp_w = width * 0.085
        clasp_h = height * 0.075
        top = y0 + height * (0.40 if style == "top_handle" else 0.10)
        draw.rounded_rectangle((cx - clasp_w / 2, top, cx + clasp_w / 2, top + clasp_h),
                               radius=int(clasp_h * 0.3), fill=gold, outline=dark_gold,
                               width=max(1, int(scale)))
    elif style == "baguette":
        ring = width * 0.06
        draw.ellipse((x0 - ring * 0.5, y0 + height * 0.18, x0 + ring * 0.5, y0 + height * 0.18 + ring),
                     outline=gold, width=max(2, int(scale * 2)))
        draw.ellipse((x1 - ring * 0.5, y0 + height * 0.18, x1 + ring * 0.5, y0 + height * 0.18 + ring),
                     outline=gold, width=max(2, int(scale * 2)))
    elif style == "crescent":
        stud = width * 0.035
        draw.ellipse((cx - stud / 2, y0 + height * 0.72, cx + stud / 2, y0 + height * 0.72 + stud),
                     fill=gold)


def _draw_handle(canvas, box, style, leather, scale):
    draw = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = box
    width, height = x1 - x0, y1 - y0
    cx = (x0 + x1) / 2
    stroke = max(3, int(width * 0.028))
    dark = tuple(max(0, c - 12) for c in leather[1])
    mid = tuple(max(0, c - 2) for c in leather[0])

    def half_arc(left, right, anchor_y, rise, fill, thickness):
        """Upper half of an ellipse whose ends sit exactly on `anchor_y`."""
        draw.arc((left, anchor_y - rise, right, anchor_y + rise),
                 start=180, end=360, fill=fill, width=thickness)

    if style == "top_handle":
        span = width * 0.40
        half_arc(cx - span / 2, cx + span / 2, y0 + height * 0.01, height * 0.30, dark, stroke)
        for side in (-1, 1):
            tab = width * 0.028
            tx = cx + side * span / 2
            draw.rounded_rectangle((tx - tab, y0 - height * 0.03, tx + tab, y0 + height * 0.08),
                                   radius=int(tab * 0.7), fill=mid)
    elif style == "tote":
        span = width * 0.28
        for side in (-1, 1):
            hx = cx + side * width * 0.21
            half_arc(hx - span / 2, hx + span / 2, y0 + height * 0.01, height * 0.26, dark, stroke)
    elif style == "crescent":
        half_arc(x0 + width * 0.15, x1 - width * 0.15, y0 + height * 0.30,
                 height * 0.78, dark, max(3, int(stroke * 0.75)))
    elif style in ("woven", "baguette", "pouch"):
        half_arc(x0 + width * 0.04, x1 - width * 0.04, y0 + height * 0.05,
                 height * 0.66, dark, max(3, int(stroke * 0.5)))


def draw_bag(canvas, style, box, colour_key, scale=1.0, light=1.0):
    """Render one bag into `canvas` (already at supersampled resolution)."""
    top, bottom = LEATHERS.get(colour_key, LEATHERS["clay"])
    x0, y0, x1, y1 = box
    width, height = x1 - x0, y1 - y0

    soft_shadow(canvas, (x0 - width * 0.10, y1 - height * 0.10,
                         x1 + width * 0.10, y1 + height * 0.16),
                blur=height * 0.10, opacity=int(76 + 34 * (1 - light)))

    _draw_handle(canvas, box, style, (top, bottom), scale)

    mask = _body_mask(canvas.size, style, box)
    shape_fill(canvas, mask, top, bottom, angle=108)

    add_highlight(canvas, mask, (x0 + width * 0.08, y0 + height * 0.04,
                                 x0 + width * 0.62, y0 + height * 0.52), strength=int(48 * light))
    add_shade(canvas, mask, (x0 + width * 0.44, y0 + height * 0.50,
                             x1 + width * 0.16, y1 + height * 0.18), strength=64)
    add_shade(canvas, mask, (x0 - width * 0.2, y1 - height * 0.16, x1 + width * 0.2, y1 + height * 0.1),
              strength=40)

    if style == "woven":
        _draw_weave(canvas, mask, box, top, bottom)
    elif style in ("top_handle", "tote"):
        flap = Image.new("L", canvas.size, 0)
        ImageDraw.Draw(flap).rounded_rectangle(
            (x0 + width * 0.02, y0 - height * 0.02, x1 - width * 0.02, y0 + height * 0.44),
            radius=int(width * 0.05), fill=255)
        flap = ImageChops.multiply(flap, mask)
        canvas.paste(linear_gradient(canvas.size, tuple(min(255, c + 8) for c in top), bottom, 104),
                     (0, 0), flap)
        seam = ImageChops.subtract(flap, flap.filter(ImageFilter.MinFilter(3)))
        canvas.paste(Image.new("RGB", canvas.size, tuple(max(0, c - 26) for c in bottom)),
                     (0, 0), seam.filter(ImageFilter.GaussianBlur(1.2)))

    if style in ("top_handle", "tote", "woven", "baguette"):
        gusset = Image.new("L", canvas.size, 0)
        ImageDraw.Draw(gusset).rectangle((x1 - width * 0.11, y0, x1, y1), fill=88)
        gusset = ImageChops.multiply(gusset.filter(ImageFilter.GaussianBlur(width * 0.02)), mask)
        canvas.paste(Image.new("RGB", canvas.size, (26, 18, 14)), (0, 0), gusset)

    edge = ImageChops.subtract(mask, mask.filter(ImageFilter.MinFilter(5)))
    edge = edge.point(lambda v: int(v * 0.55))
    canvas.paste(Image.new("RGB", canvas.size, tuple(max(0, c - 34) for c in bottom)), (0, 0),
                 edge.filter(ImageFilter.GaussianBlur(1.6)))

    _draw_hardware(canvas, box, style, scale)


# ------------------------------------------------------------------ scenes
def product_shot(style, colour_key, size=(900, 1050), seed=1, zoom=1.0):
    """A single bag on a soft studio backdrop, framed like the reference cards."""
    width, height = size[0] * SS, size[1] * SS
    canvas = linear_gradient((width, height), STUDIO_TOP, STUDIO_BOTTOM, 96)

    glow = Image.new("L", (width, height), 0)
    ImageDraw.Draw(glow).ellipse((width * 0.10, height * 0.02, width * 0.94, height * 0.72), fill=40)
    canvas.paste(Image.new("RGB", (width, height), (255, 253, 248)), (0, 0),
                 glow.filter(ImageFilter.GaussianBlur(width * 0.14)))

    # width, height and vertical placement tuned per silhouette so straps and
    # handles always sit inside the frame at the reference card proportions.
    framing = {
        "top_handle": (0.54, 0.36, 0.58),
        "tote": (0.50, 0.38, 0.58),
        "woven": (0.56, 0.30, 0.62),
        "crescent": (0.60, 0.24, 0.62),
        "baguette": (0.56, 0.19, 0.64),
        "pouch": (0.46, 0.30, 0.62),
    }
    frame_w, frame_h, centre_y = framing.get(style, framing["top_handle"])
    bag_w = width * frame_w * zoom
    bag_h = height * frame_h * zoom

    cx, cy = width * 0.5, height * centre_y
    box = (cx - bag_w / 2, cy - bag_h / 2, cx + bag_w / 2, cy + bag_h / 2)
    draw_bag(canvas, style, box, colour_key, scale=SS)

    canvas = canvas.resize(size, Image.LANCZOS)
    return grain(canvas, amount=4, seed=seed)


def hero_shot(colour_keys, size=(2400, 1300), seed=3):
    """Dark editorial hero: warm drapery, a stone plinth and a group of bags."""
    width, height = size[0] * SS // 2, size[1] * SS // 2
    canvas = linear_gradient((width, height), (62, 47, 36), (24, 17, 13), 112)

    rng = random.Random(seed)

    # soft drapery folds behind the still life
    drape = Image.new("L", (width, height), 0)
    ddraw = ImageDraw.Draw(drape)
    for i in range(11):
        x = width * (0.02 + i * 0.095) + rng.randint(-40, 40)
        ddraw.polygon([(x, -height * 0.05), (x + width * 0.05, -height * 0.05),
                       (x + width * 0.026, height * 0.86), (x - width * 0.014, height * 0.86)],
                      fill=rng.randint(16, 46))
    canvas.paste(Image.new("RGB", (width, height), (156, 118, 82)), (0, 0),
                 drape.filter(ImageFilter.GaussianBlur(width * 0.030)))

    # warm key light from the upper right
    shaft = Image.new("L", (width, height), 0)
    ImageDraw.Draw(shaft).polygon(
        [(width * 0.46, -height * 0.1), (width * 1.1, -height * 0.1),
         (width * 1.1, height * 0.95), (width * 0.68, height * 1.05)], fill=64)
    canvas.paste(Image.new("RGB", (width, height), (236, 200, 156)), (0, 0),
                 shaft.filter(ImageFilter.GaussianBlur(width * 0.085)))

    # stone plinth: a lit top surface with a shadowed front face
    surface_y = height * 0.70
    top_face = Image.new("L", (width, height), 0)
    ImageDraw.Draw(top_face).polygon(
        [(width * 0.10, surface_y + height * 0.05), (width * 0.30, surface_y - height * 0.055),
         (width * 1.02, surface_y - height * 0.015), (width * 1.02, surface_y + height * 0.10)],
        fill=255)
    top_face = round_corners(top_face, width * 0.006)
    canvas.paste(linear_gradient((width, height), (142, 120, 98), (92, 74, 58), 96), (0, 0),
                 top_face.filter(ImageFilter.GaussianBlur(2)))

    front_face = Image.new("L", (width, height), 0)
    ImageDraw.Draw(front_face).polygon(
        [(width * 0.10, surface_y + height * 0.05), (width * 1.02, surface_y + height * 0.10),
         (width * 1.02, height * 1.02), (width * 0.02, height * 1.02)], fill=255)
    canvas.paste(linear_gradient((width, height), (86, 68, 53), (38, 29, 23), 100), (0, 0),
                 front_face.filter(ImageFilter.GaussianBlur(2)))

    # bags resting on the plinth, back row first
    layout = [
        ("top_handle", 0.700, 0.215, 0.230, -0.020),
        ("woven",      0.475, 0.235, 0.155, 0.000),
        ("pouch",      0.865, 0.160, 0.185, 0.005),
        ("baguette",   0.612, 0.150, 0.052, 0.014),
    ]
    for index, (style, cx, bag_w, bag_h, lift) in enumerate(layout):
        colour = colour_keys[index % len(colour_keys)]
        w = width * bag_w
        h = height * bag_h
        bottom = surface_y + height * lift
        box = (width * cx - w / 2, bottom - h, width * cx + w / 2, bottom)
        draw_bag(canvas, style, box, colour, scale=SS / 2, light=0.5)

    canvas = canvas.resize(size, Image.LANCZOS)
    canvas = vignette(canvas, strength=70)
    return grain(canvas, amount=5, seed=seed)


def editorial_shot(size=(2400, 900), seed=5, palette=((198, 172, 144), (108, 86, 68)),
                   bag="crescent", colour="chestnut"):
    """Wide architectural strip used for the full-width editorial banners."""
    width, height = size[0] * SS // 2, size[1] * SS // 2
    canvas = linear_gradient((width, height), palette[0], palette[1], 78)

    # colonnade: alternating lit shafts and deep reveals
    for i in range(8):
        x = width * (0.015 + i * 0.132)
        col = Image.new("L", (width, height), 0)
        ImageDraw.Draw(col).rectangle((x, -height * 0.12, x + width * 0.070, height * 1.12), fill=120)
        canvas.paste(Image.new("RGB", (width, height), (240, 226, 204)), (0, 0),
                     col.filter(ImageFilter.GaussianBlur(width * 0.004)))
        reveal = Image.new("L", (width, height), 0)
        ImageDraw.Draw(reveal).rectangle(
            (x + width * 0.070, -height * 0.12, x + width * 0.098, height * 1.12), fill=130)
        canvas.paste(Image.new("RGB", (width, height), (52, 38, 28)), (0, 0),
                     reveal.filter(ImageFilter.GaussianBlur(width * 0.006)))

    # floor plane
    floor_y = height * 0.74
    floor = Image.new("L", (width, height), 0)
    ImageDraw.Draw(floor).rectangle((0, floor_y, width, height), fill=255)
    canvas.paste(linear_gradient((width, height), (150, 126, 102), (74, 58, 45), 96), (0, 0),
                 floor.filter(ImageFilter.GaussianBlur(width * 0.003)))

    # deep shadow across the left third so overlaid type stays readable
    shade = Image.new("L", (width, height), 0)
    ImageDraw.Draw(shade).polygon([(0, 0), (width * 0.50, 0), (width * 0.34, height), (0, height)],
                                  fill=118)
    canvas.paste(Image.new("RGB", (width, height), (36, 26, 20)), (0, 0),
                 shade.filter(ImageFilter.GaussianBlur(width * 0.045)))

    bag_w, bag_h = width * 0.135, height * 0.24
    cx = width * 0.66
    draw_bag(canvas, bag, (cx - bag_w / 2, floor_y - bag_h, cx + bag_w / 2, floor_y),
             colour, scale=SS / 2, light=0.75)

    canvas = canvas.resize(size, Image.LANCZOS)
    canvas = vignette(canvas, strength=44)
    return grain(canvas, amount=4, seed=seed)


def square_shot(colour, style, size=(700, 700), seed=9, palette=None):
    """Square crop for the Instagram strip."""
    width, height = size[0] * SS // 2, size[1] * SS // 2
    palette = palette or ((206, 186, 164), (138, 116, 96))
    canvas = linear_gradient((width, height), palette[0], palette[1], 100)
    glow = Image.new("L", (width, height), 0)
    ImageDraw.Draw(glow).ellipse((width * 0.1, -height * 0.2, width * 1.1, height * 0.8), fill=52)
    canvas.paste(Image.new("RGB", (width, height), (252, 244, 232)), (0, 0),
                 glow.filter(ImageFilter.GaussianBlur(width * 0.12)))
    bag_w, bag_h = width * 0.58, height * 0.40
    if style in ("crescent", "baguette"):
        bag_h = height * 0.24
    draw_bag(canvas, style, (width * 0.5 - bag_w / 2, height * 0.56 - bag_h / 2,
                             width * 0.5 + bag_w / 2, height * 0.56 + bag_h / 2), colour, scale=SS / 2)
    canvas = canvas.resize(size, Image.LANCZOS)
    return grain(canvas, amount=4, seed=seed)


def to_bytes(image, quality=88):
    buffer = BytesIO()
    image.convert("RGB").save(buffer, format="JPEG", quality=quality, optimize=True, progressive=True)
    buffer.seek(0)
    return buffer
