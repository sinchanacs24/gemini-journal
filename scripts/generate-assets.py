#!/usr/bin/env python3
"""Generates every visual asset for Gemini Journal as original SVG artwork.
One palette, one set of primitives -> the whole set reads as one product."""
import math, os, random

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- tokens
INK      = "#08061A"
NAVY     = "#120E30"
INDIGO   = "#241C5C"
VIOLET   = "#4B2FA8"
PURPLE   = "#8B5CF6"
LAVENDER = "#C4B5FD"
SOFTBLUE = "#7DB8F0"
PINK     = "#F5A0C8"
PEACH    = "#FFC48A"
GOLD     = "#FFE7B0"
MINT     = "#8FE3D0"

def lg(uid, stops, x1=0, y1=0, x2=0, y2=1):
    s = "".join('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>' % (o, c, a)
                for o, c, a in stops)
    return ('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>'
            % (uid, x1, y1, x2, y2, s))

def rg(uid, stops, cx=.5, cy=.5, r=.5):
    s = "".join('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>' % (o, c, a)
                for o, c, a in stops)
    return '<radialGradient id="%s" cx="%s" cy="%s" r="%s">%s</radialGradient>' % (
        uid, cx, cy, r, s)

def grain(uid, opacity=.05, freq=.9):
    return ('<filter id="%s" x="0" y="0" width="100%%" height="100%%">'
            '<feTurbulence type="fractalNoise" baseFrequency="%s" numOctaves="3" seed="7"/>'
            '<feColorMatrix type="saturate" values="0"/></filter>' % (uid, freq)), \
           '<rect width="100%%" height="100%%" filter="url(#%s)" opacity="%s" ' \
           'style="mix-blend-mode:overlay"/>' % (uid, opacity)

def blur(uid, s):
    return '<filter id="%s" x="-60%%" y="-60%%" width="220%%" height="220%%">' \
           '<feGaussianBlur stdDeviation="%s"/></filter>' % (uid, s)

def sparkle(x, y, s, fill=GOLD, op=1.0):
    k = s * .32
    return ('<path d="M %s %s C %s %s %s %s %s %s C %s %s %s %s %s %s '
            'C %s %s %s %s %s %s C %s %s %s %s %s %s Z" fill="%s" opacity="%s"/>' % (
        x, y - s, x, y - k, x + k, y, x + s, y,
        x + k, y, x, y + k, x, y + s,
        x, y + k, x - k, y, x - s, y,
        x - k, y, x, y - k, x, y - s, fill, op))

def ridge(rng, w, h, base, amp, roughness, seed, x0=0.0):
    """Alternating peaks and valleys -> a sharp mountain silhouette."""
    r = random.Random(seed)
    n = max(4, int(w / roughness))
    pts = [(-20.0, base + amp * .3)]
    for i in range(n + 1):
        x = w * i / n + r.uniform(-w / n * .42, w / n * .42)
        if i % 2:                                   # peak
            y = base - amp * r.uniform(.30, 1.0) * (1.25 if r.random() < .22 else 1)
        else:                                       # valley
            y = base + amp * r.uniform(.02, .55)
        pts.append((round(min(max(x, -20), w + 20), 1), round(max(4, y), 1)))
    pts.append((w + 20.0, base + amp * .3))
    d = "M -20 %s L %s" % (h + 20, " L ".join("%s %s" % p for p in pts))
    return d + " L %s %s Z" % (w + 20, h + 20)

def stars(rng_seed, w, h, n, ymax=None, minr=.4, maxr=1.7, colors=("#FFFFFF", LAVENDER, SOFTBLUE)):
    r = random.Random(rng_seed)
    ymax = ymax or h
    out = []
    for _ in range(n):
        x, y = round(r.uniform(0, w), 1), round(r.uniform(0, ymax), 1)
        rad = round(r.uniform(minr, maxr), 2)
        op = round(r.uniform(.25, .95), 2)
        out.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity="%s"/>'
                   % (x, y, rad, r.choice(colors), op))
    for _ in range(max(2, n // 26)):
        out.append(sparkle(round(r.uniform(0, w), 1), round(r.uniform(0, ymax * .8), 1),
                           round(r.uniform(3, 7), 1), "#FFFFFF", .75))
    return "".join(out)

def shimmer(seed, w, y0, y1, cx, color="#FFFFFF"):
    """Broken horizontal light lines: a reflection on water."""
    r = random.Random(seed)
    out, y = [], y0
    while y < y1:
        t = (y - y0) / max(1, (y1 - y0))
        wd = w * (.06 + .34 * (1 - t)) * r.uniform(.5, 1.35)
        x = cx - wd / 2 + r.uniform(-w * .05, w * .05)
        out.append('<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" '
                   'opacity="%s"/>' % (round(x, 1), round(y, 1), round(wd, 1),
                                       round(1.6 + t * 2.2, 1), 2, color,
                                       round(.36 * (1 - t * .75) * r.uniform(.5, 1), 3)))
        y += r.uniform(5, 13) + t * 9
    return "".join(out)

def svg(w, h, body, defs="", extra=""):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" '
            'height="%s" role="img">%s%s%s</svg>' % (w, h, w, h, defs and "<defs>%s</defs>" % defs,
                                                     body, extra))

# Artwork is filed by kind so the asset library stays browsable.
SUBDIR = {
    "hero-": "backgrounds", "login-": "backgrounds",
    "cover-": "journal-covers",
    "empty-": "illustrations", "privacy-": "illustrations",
    "ai-": "icons",
}

def subdir_for(name):
    for prefix, folder in SUBDIR.items():
        if name.startswith(prefix):
            return folder
    return ""

def write(name, content):
    folder = os.path.join(OUT, subdir_for(name))
    os.makedirs(folder, exist_ok=True)
    p = os.path.join(folder, name)
    open(p, "w").write(content)
    print("%-34s %6.1f KB" % (name, len(content) / 1024))

# ------------------------------------------------------- signature scene
def lake_scene(w, h, uid, *, colors, sun=(0.5, 0.42), sun_col=(GOLD, PEACH),
               horizon=.55, ridges=None, star_count=0, moon=False, sun_r=None,
               water_stops=None, seed=1):
    """The product's core landscape: sky, light source, layered ridges, mirrored water.
    Sky stops are anchored to the horizon so the warm band always lands on it."""
    hy = h * horizon
    sx, sy = w * sun[0], h * sun[1]
    sun_r = sun_r or w * .045
    ridges = ridges or [(INDIGO, .62, 1.0), (VIOLET, .72, .85), (NAVY, .86, 1.0)]
    off = [0, .40, .66, .83, .93, 1.0]
    sky_stops = [(round(o * horizon, 4), c, 1) for o, c in zip(off, colors)]
    sky_stops.append((1, colors[-1], 1))
    d = [lg(uid + "sky", sky_stops),
         rg(uid + "glow", [(0, sun_col[0], .95), (.28, sun_col[1], .55),
                           (.62, PURPLE, .18), (1, PURPLE, 0)]),
         rg(uid + "sun", [(0, "#FFFFFF", 1), (.45, sun_col[0], 1), (1, sun_col[1], .0)]),
         blur(uid + "b", w * .012)]
    ws = water_stops or [(0, colors[-1], .42), (.10, colors[-2], .45),
                         (.32, colors[-3], .50), (.66, INDIGO, .88), (1, NAVY, 1)]
    d.append(lg(uid + "water", ws))
    d.append(rg(uid + "vig", [(.55, "#000000", 0), (1, INK, .55)]))
    d.append(lg(uid + "haze", [(0, colors[-2], 0), (1, colors[-1], .55)]))
    gf, gr = grain(uid + "grain", .055)
    d.append(gf)
    b = ['<rect width="%s" height="%s" fill="url(#%ssky)"/>' % (w, h, uid)]
    if star_count:
        b.append(stars(seed * 3, w, hy * .96, star_count, ymax=hy * .9))
    # soft cloud bands
    r = random.Random(seed)
    for i in range(6):
        cy = hy * (.12 + .12 * i) + r.uniform(-8, 8)
        cw = w * r.uniform(.28, .62)
        cx = r.uniform(-w * .1, w * .95)
        b.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s" opacity="%s" '
                 'filter="url(#%sb)"/>' % (round(cx, 1), round(cy, 1), round(cw / 2, 1),
                                           round(h * r.uniform(.012, .03), 1),
                                           r.choice([PINK, LAVENDER, PEACH, SOFTBLUE]),
                                           round(r.uniform(.10, .26), 2), uid))
    b.append('<circle cx="%s" cy="%s" r="%s" fill="url(#%sglow)"/>'
             % (round(sx, 1), round(sy, 1), round(sun_r * 7.5, 1), uid))
    if moon:
        b.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".95"/>'
                 % (round(sx, 1), round(sy, 1), round(sun_r, 1), "#EFE6FF"))
        b.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".35"/>'
                 % (round(sx, 1), round(sy, 1), round(sun_r * 1.35, 1), "#CDB8FF"))
    else:
        b.append('<circle cx="%s" cy="%s" r="%s" fill="url(#%ssun)"/>'
                 % (round(sx, 1), round(sy, 1), round(sun_r * 1.5, 1), uid))
    # ridges, far to near
    for i, (col, frac, op) in enumerate(ridges):
        amp = h * frac
        b.append('<path d="%s" fill="%s" opacity="%s"/>' % (
            ridge(None, w, hy, hy - amp * .18, amp, w / (5 + i * 3),
                  seed * 10 + i, x0=i * 1.7), col, op))
        if i == 0:
            b.append('<rect x="0" y="%s" width="%s" height="%s" fill="url(#%shaze)" '
                     'opacity=".8"/>' % (round(hy - h * .22, 1), w, round(h * .22, 1), uid))
    # water
    b.append('<rect x="0" y="%s" width="%s" height="%s" fill="url(#%swater)"/>'
             % (round(hy, 1), w, round(h - hy, 1), uid))
    b.append('<rect x="0" y="%s" width="%s" height="%s" fill="%s" opacity=".22" '
             'filter="url(#%sb)"/>' % (round(hy - 4, 1), w, 8, colors[-1], uid))
    b.append(shimmer(seed * 7, w, hy + 2, h, sx, sun_col[0] if not moon else "#E7DBFF"))
    b.append('<rect width="%s" height="%s" fill="url(#%svig)"/>' % (w, h, uid))
    b.append(gr)
    return d, b

# ============================================================== 1. HERO
def hero():
    w, h = 1600, 640
    d, b = lake_scene(w, h, "h", colors=["#0A0730", "#241663", "#6B3A9C", "#C86D9E", "#FF9E7C", "#FFE0A8"],
                      sun=(.53, .345), horizon=.56, star_count=110, seed=3,
                      ridges=[("#6E4BAE", .045, .45), ("#3F2A84", .085, .80),
                              ("#1E1450", .135, 1)])
    write("hero-dashboard.svg", svg(w, h, "".join(b), "".join(d)))

# ========================================================= 2. COVERS
CW, CH = 800, 520

def cover_goals():
    d, b = lake_scene(CW, CH, "cg", colors=["#0C0834", "#2A1A6B", "#6B3C9E", "#B7659E", "#F59A82", "#FFD9A0"],
                      sun=(.72, .34), horizon=.62, star_count=45, seed=11,
                      ridges=[("#7A54B0", .05, .45), ("#3B2880", .09, .9)])
    # a single dominant snow-capped peak
    d.append(lg("cgpk", [(0, "#3A2680", 1), (1, "#150E3E", 1)]))
    b.append('<path d="M -20 540 L 180 470 L 300 250 L 350 300 L 430 190 L 560 380 '
             'L 700 300 L 820 540 Z" fill="url(#cgpk)"/>')
    b.append('<path d="M 430 190 L 560 380 L 700 300 L 820 540 L 430 540 Z" '
             'fill="#0E0930" opacity=".45"/>')
    b.append('<path d="M 430 190 L 470 250 L 445 245 L 420 280 L 395 250 L 375 268 Z" '
             'fill="#E8DBFF" opacity=".9"/>')
    b.append('<path d="M 300 250 L 325 288 L 308 284 L 290 300 L 278 288 Z" '
             'fill="#E8DBFF" opacity=".65"/>')
    write("cover-goals-mountain.svg", svg(CW, CH, "".join(b), "".join(d)))

def cover_reflection():
    d, b = lake_scene(CW, CH, "cr", colors=["#050418", "#150E48", "#2E1D74", "#4A2C9C", "#7A4FB8", "#A76BC8"],
                      sun=(.5, .26), sun_col=("#F0E4FF", LAVENDER), sun_r=CW * .028,
                      horizon=.74, star_count=240, moon=True, seed=5,
                      ridges=[("#2C1E66", .055, .8), ("#150E42", .10, 1)])
    # milky way band
    d.append(blur("crmw", 26))
    b.insert(2, '<ellipse cx="430" cy="140" rx="360" ry="46" fill="%s" opacity=".20" '
                'filter="url(#crmw)" transform="rotate(-14 430 140)"/>'
                '<ellipse cx="430" cy="140" rx="300" ry="24" fill="%s" opacity=".22" '
                'filter="url(#crmw)" transform="rotate(-14 430 140)"/>' % (LAVENDER, PINK))
    # seated figure on the shore
    b.append('<path d="M -20 470 C 120 442 240 436 400 436 C 560 436 680 442 820 470 '
             'L 820 540 L -20 540 Z" fill="#08061C"/>')
    b.append('<g fill="#08061C"><circle cx="400" cy="322" r="24"/>'
             '<path d="M 358 418 C 358 368 378 348 400 348 C 422 348 442 368 442 418 Z"/>'
             '<path d="M 350 418 L 450 418 L 462 434 L 338 434 Z"/></g>')
    b.append('<ellipse cx="400" cy="440" rx="104" ry="10" fill="#08061C"/>')
    write("cover-reflection-starry.svg", svg(CW, CH, "".join(b), "".join(d)))

def cover_forest():
    w, h = CW, CH
    uid = "cf"
    d = [lg(uid + "sky", [(0, "#1B1240", 1), (.5, "#4A2E7E", 1), (1, "#FFC48A", 1)]),
         rg(uid + "glow", [(0, GOLD, .95), (.35, PEACH, .5), (1, PURPLE, 0)]),
         blur(uid + "b", 22)]
    gf, gr = grain(uid + "g", .06)
    d.append(gf)
    b = ['<rect width="%s" height="%s" fill="url(#%ssky)"/>' % (w, h, uid),
         '<circle cx="400" cy="300" r="230" fill="url(#%sglow)"/>' % uid]
    # receding path
    b.append('<path d="M 350 300 L 450 300 L 640 520 L 160 520 Z" fill="%s" opacity=".85"/>'
             % "#C9885F")
    b.append('<path d="M 368 300 L 432 300 L 540 520 L 260 520 Z" fill="%s" opacity=".55"/>'
             % GOLD)
    r = random.Random(21)
    trunks = []
    for side in (-1, 1):
        for i in range(6):
            t = i / 5
            x = 400 + side * (46 + t * 420) + r.uniform(-14, 14)
            tw = 8 + t * 46
            top = 300 - t * 300 - r.uniform(0, 60)
            shade = ["#1D1240", "#251652", "#160E33"][i % 3]
            trunks.append((t, '<path d="M %s %s L %s %s L %s %s L %s %s Z" fill="%s"/>'
                           % (round(x - tw / 2, 1), round(top, 1), round(x + tw / 2, 1),
                              round(top, 1), round(x + tw * .8, 1), h,
                              round(x - tw * .8, 1), h, shade)))
            # canopy blobs
            for k in range(3):
                trunks.append((t, '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s" '
                                  'opacity=".9"/>' % (round(x + r.uniform(-40, 40), 1),
                                                      round(top - r.uniform(0, 70), 1),
                                                      round(40 + t * 90, 1), round(26 + t * 60, 1),
                                                      shade)))
    for _, s in sorted(trunks, key=lambda z: z[0]):
        b.append(s)
    b.append('<rect width="%s" height="%s" fill="#0B0722" opacity=".18"/>' % (w, h))
    b.append(stars(9, w, 300, 30, ymax=200))
    b.append(gr)
    write("cover-personal-forest.svg", svg(w, h, "".join(b), "".join(d)))

def cover_moonlake():
    d, b = lake_scene(CW, CH, "cm", colors=["#060420", "#161052", "#33208A", "#5B34A8", "#8E52B8", "#C77FC4"],
                      sun=(.64, .30), sun_col=("#F4EAFF", LAVENDER), sun_r=CW * .042,
                      horizon=.60, star_count=170, moon=True, seed=8,
                      ridges=[("#452B90", .06, .6), ("#1C1350", .105, .97)])
    write("cover-moonlit-lake.svg", svg(CW, CH, "".join(b), "".join(d)))

def cover_sunrise():
    d, b = lake_scene(CW, CH, "cs", colors=["#1B1150", "#4A2E92", "#9A54A8", "#E8809C", "#FFB07A", "#FFE9BC"],
                      sun=(.44, .40), horizon=.58, star_count=25, seed=14, sun_r=CW * .05,
                      ridges=[("#9A6BC4", .04, .35), ("#4A2E86", .075, .7),
                              ("#221450", .12, .97)])
    # birds
    for x, y, s in [(600, 130, 1), (640, 108, .75), (560, 96, .6)]:
        b.append('<path d="M %s %s q %s %s %s 0 q %s %s %s 0" stroke="#2A1B5E" '
                 'stroke-width="%s" fill="none" opacity=".55" stroke-linecap="round"/>'
                 % (x, y, 9 * s, -8 * s, 18 * s, 9 * s, -8 * s, 18 * s, round(2 * s, 1)))
    write("cover-sunrise.svg", svg(CW, CH, "".join(b), "".join(d)))

def cover_ideas():
    w, h, uid = CW, CH, "ci"
    d = [lg(uid + "bg", [(0, "#150E38", 1), (.6, "#2E1D6E", 1), (1, "#4B2FA8", 1)]),
         rg(uid + "o", [(0, "#FFFFFF", .95), (.3, LAVENDER, .8), (.7, PURPLE, .35),
                        (1, PURPLE, 0)]), blur(uid + "b", 18), blur(uid + "b2", 40)]
    gf, gr = grain(uid + "g", .06)
    d.append(gf)
    b = ['<rect width="%s" height="%s" fill="url(#%sbg)"/>' % (w, h, uid)]
    r = random.Random(31)
    for col, cx, cy, rr in [(PINK, 250, 180, 150), (SOFTBLUE, 570, 350, 170),
                            (MINT, 600, 140, 110), (PURPLE, 300, 400, 160)]:
        b.append('<circle cx="%s" cy="%s" r="%s" fill="%s" opacity=".30" '
                 'filter="url(#%sb2)"/>' % (cx, cy, rr, col, uid))
    # orbit rings
    for i, (rx, ry, rot, op) in enumerate([(230, 82, -18, .55), (170, 60, 26, .4),
                                           (280, 105, 8, .28)]):
        b.append('<ellipse cx="400" cy="260" rx="%s" ry="%s" fill="none" stroke="%s" '
                 'stroke-width="1.6" opacity="%s" transform="rotate(%s 400 260)"/>'
                 % (rx, ry, LAVENDER, op, rot))
    b.append('<circle cx="400" cy="260" r="78" fill="url(#%so)"/>' % uid)
    b.append('<circle cx="400" cy="260" r="30" fill="#FFFFFF" opacity=".92"/>')
    for x, y, s in [(210, 130, 13), (628, 200, 10), (520, 420, 12), (300, 430, 8),
                    (660, 330, 7), (150, 300, 9)]:
        b.append(sparkle(x, y, s, LAVENDER, .9))
    b.append(stars(4, w, h, 60))
    b.append(gr)
    write("cover-ideas-abstract.svg", svg(w, h, "".join(b), "".join(d)))

def cover_career():
    w, h, uid = CW, CH, "cc"
    d = [lg(uid + "bg", [(0, "#170F3C", 1), (.55, "#3A2483", 1), (1, "#7A4AA8", 1)]),
         rg(uid + "sun", [(0, GOLD, .9), (.4, PEACH, .45), (1, PURPLE, 0)]),
         lg(uid + "bar", [(0, LAVENDER, 1), (1, PURPLE, 1)]), blur(uid + "b", 20)]
    gf, gr = grain(uid + "g", .06)
    d.append(gf)
    b = ['<rect width="%s" height="%s" fill="url(#%sbg)"/>' % (w, h, uid),
         '<circle cx="620" cy="150" r="230" fill="url(#%ssun)"/>' % uid,
         stars(6, w, 320, 55, ymax=300)]
    # ascending steps
    xs = [120, 230, 340, 450, 560]
    hs = [90, 150, 215, 290, 370]
    for x, hh in zip(xs, hs):
        b.append('<rect x="%s" y="%s" width="86" height="%s" rx="12" fill="url(#%sbar)" '
                 'opacity=".92"/>' % (x, 440 - hh, hh, uid))
        b.append('<rect x="%s" y="%s" width="86" height="8" rx="4" fill="#FFFFFF" '
                 'opacity=".45"/>' % (x, 440 - hh))
    # rising trajectory
    pts = " ".join("%s %s" % (x + 43, 440 - hh - 34) for x, hh in zip(xs, hs))
    b.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="4" '
             'stroke-linecap="round" opacity=".95"/>' % (pts, GOLD))
    for x, hh in zip(xs, hs):
        b.append('<circle cx="%s" cy="%s" r="6.5" fill="%s"/>' % (x + 43, 440 - hh - 34, GOLD))
    b.append('<path d="M 640 74 L 690 62 L 678 112 Z" fill="%s"/>' % GOLD)
    b.append('<rect x="0" y="440" width="%s" height="%s" fill="#0D0929" opacity=".85"/>'
             % (w, h - 440))
    b.append(sparkle(700, 250, 12, LAVENDER, .8) + sparkle(96, 190, 9, LAVENDER, .7))
    b.append(gr)
    write("cover-career-growth.svg", svg(w, h, "".join(b), "".join(d)))

def cover_workspace():
    w, h, uid = CW, CH, "cw"
    d = [lg(uid + "bg", [(0, "#0D0A28", 1), (.6, "#1E1550", 1), (1, "#33206E", 1)]),
         rg(uid + "lamp", [(0, GOLD, .85), (.35, PEACH, .38), (1, PURPLE, 0)]),
         lg(uid + "screen", [(0, SOFTBLUE, 1), (1, PURPLE, 1)]), blur(uid + "b", 16)]
    gf, gr = grain(uid + "g", .06)
    d.append(gf)
    b = ['<rect width="%s" height="%s" fill="url(#%sbg)"/>' % (w, h, uid)]
    # window with night sky
    b.append('<rect x="70" y="60" width="240" height="220" rx="14" fill="#0A0725"/>')
    b.append('<g clip-path="none">' + stars(12, 300, 260, 45) + '</g>')
    b.append('<rect x="70" y="60" width="240" height="220" rx="14" fill="none" '
             'stroke="%s" stroke-width="3" opacity=".5"/>' % LAVENDER)
    b.append('<line x1="190" y1="60" x2="190" y2="280" stroke="%s" stroke-width="2" '
             'opacity=".35"/>' % LAVENDER)
    b.append('<circle cx="600" cy="180" r="200" fill="url(#%slamp)"/>' % uid)
    # desk
    b.append('<rect x="0" y="392" width="%s" height="14" rx="4" fill="#2A1D5E"/>' % w)
    b.append('<rect x="0" y="406" width="%s" height="%s" fill="#120C34"/>' % (w, h - 406))
    # monitor
    b.append('<rect x="330" y="180" width="300" height="190" rx="14" fill="#1A1145" '
             'stroke="%s" stroke-width="3" opacity="1"/>' % VIOLET)
    b.append('<rect x="344" y="194" width="272" height="162" rx="8" fill="url(#%sscreen)" '
             'opacity=".28"/>' % uid)
    for i, wd in enumerate([180, 220, 140, 200]):
        b.append('<rect x="364" y="%s" width="%s" height="10" rx="5" fill="%s" '
                 'opacity="%s"/>' % (216 + i * 30, wd, LAVENDER, .75 - i * .12))
    b.append('<rect x="440" y="370" width="80" height="22" fill="#1A1145"/>')
    b.append('<rect x="400" y="392" width="160" height="8" rx="4" fill="#2A1D5E"/>')
    # lamp
    b.append('<path d="M 690 392 L 690 250 L 640 200" stroke="%s" stroke-width="7" '
             'fill="none" stroke-linecap="round"/>' % VIOLET)
    b.append('<path d="M 604 176 L 684 196 L 656 232 Z" fill="%s"/>' % PURPLE)
    b.append('<ellipse cx="690" cy="394" rx="34" ry="8" fill="%s"/>' % VIOLET)
    # mug + plant
    b.append('<rect x="150" y="352" width="52" height="40" rx="8" fill="%s"/>' % PINK)
    b.append('<path d="M 202 362 q 20 10 0 22" stroke="%s" stroke-width="6" fill="none"/>' % PINK)
    b.append('<path d="M 250 392 L 258 340 L 290 340 L 298 392 Z" fill="#2A1D5E"/>')
    for a in (-38, 0, 34):
        b.append('<ellipse cx="274" cy="312" rx="12" ry="30" fill="%s" opacity=".85" '
                 'transform="rotate(%s 274 340)"/>' % (MINT, a))
    b.append(gr)
    write("cover-productivity-workspace.svg", svg(w, h, "".join(b), "".join(d)))

# =================================================== 3. EMPTY STATES
def empty(name, uid, draw, label_seed=1):
    w, h = 480, 360
    d = [rg(uid + "g", [(0, PURPLE, .38), (.55, VIOLET, .16), (1, VIOLET, 0)]),
         lg(uid + "s", [(0, LAVENDER, 1), (1, PURPLE, 1)]), blur(uid + "b", 14)]
    b = ['<circle cx="240" cy="176" r="150" fill="url(#%sg)"/>' % uid,
         stars(label_seed, w, h, 34, minr=.5, maxr=1.5)]
    b.append(draw(uid))
    write(name, svg(w, h, "".join(b), "".join(d)))

def empty_entries():
    def draw(uid):
        s = ['<g fill="none" stroke="url(#%ss)" stroke-width="4" stroke-linecap="round" '
             'stroke-linejoin="round">' % uid]
        s.append('<path d="M 240 118 C 214 100 178 96 148 100 L 148 244 C 178 240 214 244 '
                 '240 262 C 266 244 302 240 332 244 L 332 100 C 302 96 266 100 240 118 Z"/>')
        s.append('<path d="M 240 118 L 240 262"/>')
        s.append('</g>')
        for i, (x, wd) in enumerate([(172, 46), (172, 58), (268, 46), (268, 58)]):
            s.append('<rect x="%s" y="%s" width="%s" height="5" rx="2.5" fill="%s" '
                     'opacity=".5"/>' % (x, 140 + (i % 2) * 22, wd, LAVENDER))
        s.append(sparkle(330, 96, 13, GOLD, .9) + sparkle(158, 274, 9, LAVENDER, .7))
        return "".join(s)
    empty("empty-no-entries.svg", "ee", draw, 41)

def empty_conversations():
    def draw(uid):
        s = ['<rect x="112" y="112" width="200" height="118" rx="26" fill="none" '
             'stroke="url(#%ss)" stroke-width="4"/>' % uid,
             '<path d="M 150 230 L 150 268 L 190 230 Z" fill="none" stroke="url(#%ss)" '
             'stroke-width="4" stroke-linejoin="round"/>' % uid]
        for i, wd in enumerate([120, 96, 64]):
            s.append('<rect x="140" y="%s" width="%s" height="8" rx="4" fill="%s" '
                     'opacity="%s"/>' % (142 + i * 24, wd, LAVENDER, .65 - i * .15))
        s.append('<rect x="252" y="176" width="132" height="86" rx="22" fill="%s" '
                 'opacity=".22"/>' % PURPLE)
        s.append('<rect x="252" y="176" width="132" height="86" rx="22" fill="none" '
                 'stroke="%s" stroke-width="3" opacity=".7"/>' % PURPLE)
        for i, wd in enumerate([84, 58]):
            s.append('<rect x="274" y="%s" width="%s" height="7" rx="3.5" fill="%s" '
                     'opacity=".6"/>' % (202 + i * 22, wd, LAVENDER))
        s.append(sparkle(346, 138, 15, GOLD, .9))
        return "".join(s)
    empty("empty-no-conversations.svg", "ec", draw, 52)

def empty_insights():
    def draw(uid):
        s = ['<circle cx="240" cy="188" r="86" fill="none" stroke="%s" stroke-width="18" '
             'opacity=".22"/>' % VIOLET]
        s.append('<path d="M 240 102 A 86 86 0 0 1 316 228" fill="none" stroke="url(#%ss)" '
                 'stroke-width="18" stroke-linecap="round"/>' % uid)
        s.append('<polyline points="180 214 216 178 250 200 300 148" fill="none" '
                 'stroke="%s" stroke-width="5" stroke-linecap="round" '
                 'stroke-linejoin="round" opacity=".9"/>' % GOLD)
        for x, y in [(180, 214), (216, 178), (250, 200), (300, 148)]:
            s.append('<circle cx="%s" cy="%s" r="6" fill="%s"/>' % (x, y, GOLD))
        s.append(sparkle(340, 108, 14, LAVENDER, .85) + sparkle(140, 268, 10, LAVENDER, .6))
        return "".join(s)
    empty("empty-no-insights.svg", "ei", draw, 63)

def empty_search():
    def draw(uid):
        s = ['<circle cx="222" cy="172" r="74" fill="%s" opacity=".14"/>' % PURPLE,
             '<circle cx="222" cy="172" r="74" fill="none" stroke="url(#%ss)" '
             'stroke-width="6"/>' % uid,
             '<path d="M 276 226 L 330 280" stroke="url(#%ss)" stroke-width="12" '
             'stroke-linecap="round"/>' % uid]
        s.append('<path d="M 200 158 L 244 202 M 244 158 L 200 202" stroke="%s" '
                 'stroke-width="6" stroke-linecap="round" opacity=".75"/>' % PINK)
        s.append(sparkle(140, 108, 12, LAVENDER, .8) + sparkle(348, 150, 9, GOLD, .8))
        return "".join(s)
    empty("empty-no-results.svg", "es", draw, 74)

# ================================================= 4. AI + 5. PRIVACY
def ai_marks():
    # star mark (brand)
    d = [lg("am", [(0, SOFTBLUE, 1), (.45, PURPLE, 1), (1, PINK, 1)], 0, 0, 1, 1)]
    b = [sparkle(32, 30, 26, "url(#am)"), sparkle(50, 50, 10, "url(#am)", .85)]
    write("ai-mark.svg", svg(64, 64, "".join(b), "".join(d)))

    # ambient orb
    d = [rg("ao", [(0, "#FFFFFF", 1), (.28, LAVENDER, .95), (.6, PURPLE, .6),
                   (1, VIOLET, 0)]), blur("aob", 6)]
    b = ['<circle cx="90" cy="90" r="86" fill="url(#ao)"/>']
    for i, (rx, ry, rot, op) in enumerate([(74, 26, -22, .6), (66, 22, 34, .45),
                                           (80, 32, 78, .3)]):
        b.append('<ellipse cx="90" cy="90" rx="%s" ry="%s" fill="none" stroke="#FFFFFF" '
                 'stroke-width="1.4" opacity="%s" transform="rotate(%s 90 90)"/>'
                 % (rx, ry, op, rot))
    b.append('<circle cx="90" cy="90" r="26" fill="#FFFFFF" opacity=".9" filter="url(#aob)"/>')
    b.append(sparkle(150, 40, 9, "#FFFFFF", .9) + sparkle(34, 142, 7, LAVENDER, .8))
    write("ai-orb.svg", svg(180, 180, "".join(b), "".join(d)))

    # thinking wave / divider
    d = [lg("aw", [(0, SOFTBLUE, 0), (.2, SOFTBLUE, 1), (.5, PURPLE, 1),
                   (.8, PINK, 1), (1, PINK, 0)], 0, 0, 1, 0)]
    pts = " ".join("%s %s" % (x, round(40 + 22 * math.sin(x / 34) * math.sin(x / 120), 1))
                   for x in range(0, 481, 8))
    b = ['<polyline points="%s" fill="none" stroke="url(#aw)" stroke-width="3" '
         'stroke-linecap="round"/>' % pts]
    write("ai-wave.svg", svg(480, 80, "".join(b), "".join(d)))

def privacy():
    w, h, uid = 420, 320, "pv"
    d = [rg(uid + "g", [(0, PURPLE, .4), (.6, VIOLET, .12), (1, VIOLET, 0)]),
         lg(uid + "s", [(0, LAVENDER, 1), (.55, PURPLE, 1), (1, SOFTBLUE, 1)], 0, 0, 1, 1),
         blur(uid + "b", 10)]
    b = ['<circle cx="210" cy="158" r="140" fill="url(#%sg)"/>' % uid,
         stars(88, w, h, 30, minr=.4, maxr=1.4)]
    shield = "M 210 46 L 312 84 L 312 168 C 312 226 268 262 210 282 C 152 262 108 226 " \
             "108 168 L 108 84 Z"
    b.append('<path d="%s" fill="url(#%ss)" opacity=".16"/>' % (shield, uid))
    b.append('<path d="%s" fill="none" stroke="url(#%ss)" stroke-width="5" '
             'stroke-linejoin="round"/>' % (shield, uid))
    b.append('<rect x="182" y="150" width="56" height="46" rx="9" fill="%s" opacity=".95"/>'
             % LAVENDER)
    b.append('<path d="M 194 150 v -14 a 16 16 0 0 1 32 0 v 14" fill="none" stroke="%s" '
             'stroke-width="6"/>' % LAVENDER)
    b.append('<circle cx="210" cy="170" r="6" fill="%s"/>' % INK)
    b.append('<rect x="207" y="170" width="6" height="14" rx="3" fill="%s"/>' % INK)
    b.append(sparkle(330, 76, 13, GOLD, .9) + sparkle(92, 220, 10, LAVENDER, .7))
    write("privacy-shield.svg", svg(w, h, "".join(b), "".join(d)))

# ========================================================= 6. LOGIN
def login():
    w, h = 1200, 1500
    d, b = lake_scene(w, h, "lg", colors=["#050318", "#181048", "#4A2C90", "#9A55A8", "#F0937E", "#FFE0A8"],
                      sun=(.5, .565), horizon=.70, star_count=300, seed=17, sun_r=w * .05,
                      ridges=[("#7A54B8", .028, .40), ("#4A2E86", .05, .72),
                              ("#2B1C60", .078, .92), ("#130D36", .115, 1)])
    b.append('<circle cx="600" cy="900" r="90" fill="none" stroke="#FFE7B0" '
             'stroke-width="1.5" opacity=".22"/>')
    write("login-hero.svg", svg(w, h, "".join(b), "".join(d)))

    # 16:9 variant for wide screens
    w, h = 1440, 900
    d, b = lake_scene(w, h, "lw", colors=["#050318", "#1B1252", "#4E2E96", "#A25AA8", "#F0937E", "#FFE0A8"],
                      sun=(.5, .445), horizon=.66, star_count=220, seed=23, sun_r=w * .042,
                      ridges=[("#7A54B8", .04, .40), ("#3E2A7E", .075, .76),
                              ("#171040", .12, 1)])
    write("login-hero-wide.svg", svg(w, h, "".join(b), "".join(d)))

for f in (hero, cover_goals, cover_reflection, cover_forest, cover_moonlake, cover_sunrise,
          cover_ideas, cover_career, cover_workspace, empty_entries, empty_conversations,
          empty_insights, empty_search, ai_marks, privacy, login):
    f()
total = sum(
    os.path.getsize(os.path.join(root, f))
    for root, _, files in os.walk(OUT) for f in files if f.endswith(".svg")
)
print("\ntotal: %.1f KB of SVG" % (total / 1024))
print("Copy into frontend/src/assets/ to use them in the app:")
print("  cp assets/*/*.svg frontend/src/assets/")
