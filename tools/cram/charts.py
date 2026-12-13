"""Draw the cram sheet's charts from the course's figures (design/bible-figures.json)."""
import json
import math
import sys

from PIL import Image, ImageDraw, ImageFont

F = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
NAVY, BLUE, GOLD, GREY, INK = (17, 45, 78), (37, 99, 160), (196, 154, 66), (200, 205, 214), (30, 33, 40)
CORAL, MINT, LAV, SKY = (230, 110, 80), (46, 160, 130), (140, 110, 200), (90, 160, 220)
font = lambda s, b=False: ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf" % ("Bold" if b else "Regular"), s)
S = 3  # draw at 3x for crispness


def journey():
    parts = [(NAVY, [1, 2, 3]), (GOLD, [4, 5]), (CORAL, [6, 7, 8]), (LAV, [9, 10]), (MINT, [11, 12]), (BLUE, [13, 14, 15]), (GREY, [16, 17])]
    names = ["Quote Desk", "Records Room", "Dice Hall", "Translator", "Balance Scales", "Frequency St", "Severity Garage",
             "Salvage Yard", "Test Track", "Inspection Bay", "Tuning Shop", "Desert Crossing", "Mixing Room",
             "Price Tag Office", "Regulator's Gate", "Research Lab", "Crash Museum"]
    W, H = 2100, 300
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    x0, step, y = 110, (W - 220) / 16, 140
    d.line([(x0, y), (x0 + 16 * step, y)], fill=GREY, width=8)
    for colour, eps in parts:
        for n in eps:
            x = x0 + (n - 1) * step
            d.ellipse([x - 34, y - 34, x + 34, y + 34], fill=colour)
            t = str(n)
            w = d.textlength(t, font=font(30, True))
            d.text((x - w / 2, y - 17), t, fill="white", font=font(30, True))
            nm = names[n - 1]
            w = d.textlength(nm, font=font(26))
            d.text((x - w / 2, y + (48 if n % 2 else -84)), nm, fill=INK, font=font(26))
    img.save(OUT + "/journey.png")


def poisson():
    lam = F["rohan"]["od_frequency"]["frequency"]
    probs = [math.exp(-lam) * lam ** k / math.factorial(k) for k in range(4)]
    W, H = 900, 520
    img = Image.new("RGB", (W, H), (244, 246, 250))
    d = ImageDraw.Draw(img)
    d.text((30, 20), "Rohan's own-damage claims in a year (Poisson, λ = %.4f)" % lam, fill=INK, font=font(28, True))
    for k, p in enumerate(probs):
        y = 100 + k * 95
        d.text((30, y + 18), "%d claim%s" % (k, "" if k == 1 else "s"), fill=INK, font=font(26))
        w = max(4, p * 560)
        d.rounded_rectangle([200, y + 10, 200 + w, y + 60], 8, fill=CORAL if k else NAVY)
        d.text((215 + w, y + 18), "%.2f%%" % (100 * p), fill=INK, font=font(26, True))
    img.save(OUT + "/poisson.png")


def lorenz():
    pts = [(p["exposure_share"], p["claims_share"]) for p in F["tiny"]["gini"]["points"]]
    W, H, m = 760, 520, 70
    img = Image.new("RGB", (W, H), (244, 246, 250))
    d = ImageDraw.Draw(img)
    sx = lambda v: m + v * (W - 2 * m)
    sy = lambda v: H - m - v * (H - 2 * m)
    d.polygon([(sx(x), sy(y)) for x, y in pts] + [(sx(1), sy(1))], fill=(225, 232, 244))
    d.line([(sx(0), sy(0)), (sx(1), sy(1))], fill=GREY, width=4)
    d.line([(sx(x), sy(y)) for x, y in pts], fill=NAVY, width=7)
    for x, y in pts:
        d.ellipse([sx(x) - 9, sy(y) - 9, sx(x) + 9, sy(y) + 9], fill=GOLD)
    d.line([(sx(0), sy(0)), (sx(1), sy(0))], fill=INK, width=3)
    d.line([(sx(0), sy(0)), (sx(0), sy(1))], fill=INK, width=3)
    d.text((W / 2 - 150, H - 60), "share of exposure (safest first)", fill=INK, font=font(24))
    d.text((m + 10, 20), "share of claims", fill=INK, font=font(24))
    d.text((sx(0.10), sy(0.40)), "random model", fill=(120, 125, 135), font=font(22))
    g = F["tiny"]["gini"]
    d.text((sx(0.52), sy(0.18)), "Gini = 1 − 2 × %.4f = %.3f" % (g["area"], g["gini"]), fill=NAVY, font=font(26, True))
    img.save(OUT + "/lorenz.png")


def price_tag():
    r = F["rohan"]
    rows = [("Own damage", r["lines"]["own_damage"], CORAL), ("Third-party property", r["lines"]["tp_property"], SKY),
            ("Bodily injury", r["lines"]["tp_injury"], LAV), ("Large-loss load", r["lines"]["large_loss_load"], GOLD),
            ("Fixed expense", r["expenses"]["fixed"], GREY),
            ("Variable expense + profit", r["gross"] - r["pure_premium"] - r["expenses"]["fixed"], (150, 156, 168))]
    W, H = 1400, 380
    img = Image.new("RGB", (W, H), (244, 246, 250))
    d = ImageDraw.Draw(img)
    d.text((30, 18), "Rohan's technical price €%s, capped at €%s" % (format(r["gross"], ",.2f"), format(r["final_price"], ",.0f")), fill=INK, font=font(30, True))
    x, scale, y = 30, (W - 60) / r["gross"], 80
    for name, v, c in rows:
        w = v * scale
        d.rectangle([x, y, x + w, y + 90], fill=c)
        if w > 120:
            d.text((x + 10, y + 14), name, fill="white", font=font(20, True))
            d.text((x + 10, y + 50), "€%s" % format(v, ",.2f"), fill="white", font=font(22))
        x += w
    cap = 30 + r["final_price"] * scale
    d.line([(cap, y - 15), (cap, y + 120)], fill=NAVY, width=6)
    w = d.textlength("band cap", font=font(24, True))
    d.text((cap - 360, y + 130), "band cap €%s (5%% of €24,000)" % format(r["final_price"], ",.0f"), fill=NAVY, font=font(24, True))
    d.text((cap - 360, y + 170), "gap €%s is paid by other customers" % format(r["gross"] - r["final_price"], ",.2f"), fill=CORAL, font=font(24, True))
    img.save(OUT + "/pricetag.png")


journey()
poisson()
lorenz()
price_tag()
print("charts written")
