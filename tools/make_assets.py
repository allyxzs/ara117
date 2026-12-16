#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 117 (PIL, determinístico).

Cena: painel escuro ameixa com vidro, anel de exposição roxo neon e
interruptores de permissão; no GIF as permissões desligam e o anel cai.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
W, H = 820, 460
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def f(caminho, tam):
    return ImageFont.truetype(caminho, tam)


def fundo(d):
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(22 + 14 * t), int(7 + 4 * t), int(34 + 17 * t)))
    d.ellipse([560, -220, 980, 200], fill=(76, 29, 149))
    d.ellipse([-220, 300, 220, 640], fill=(70, 16, 60))


def vidro(d, caixa, raio=22):
    d.rounded_rectangle(caixa, radius=raio, fill=(43, 20, 61), outline=(255, 255, 255), width=1)


def cena(pct, ligadas):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img, "RGBA")
    fundo(d)
    for i, rotulo in enumerate(["Permissões", "Rastreamento", "Dados pessoais"]):
        x = 36 + i * 150
        cor = (168, 85, 247) if i == 0 else (255, 255, 255, 28)
        d.rounded_rectangle([x, 26, x + 138, 56], radius=15, fill=cor)
        d.text((x + 69, 41), rotulo, font=f(R, 13), fill=(245, 232, 255), anchor="mm")
    d.text((36, 72), "Privacidade Essencial", font=f(B, 30), fill=(245, 232, 255))
    d.text((36, 112), "ARA 117 · ligue e desligue, veja a exposição mudar",
           font=f(R, 14), fill=(196, 181, 217))
    vidro(d, [36, 146, 330, 424])
    cx, cy, r = 183, 262, 82
    d.arc([cx - r, cy - r, cx + r, cy + r], 0, 360, fill=(255, 255, 255, 40), width=17)
    d.arc([cx - r, cy - r, cx + r, cy + r], -90, -90 + 360 * pct / 100,
          fill=(232, 121, 249), width=17)
    d.text((cx, cy - 8), f"{pct}%", font=f(B, 46), fill=(245, 232, 255), anchor="mm")
    d.text((cx, cy + 32), "DE EXPOSIÇÃO", font=f(R, 11), fill=(196, 181, 217), anchor="mm")
    nivel = "baixo" if pct < 25 else "moderado" if pct < 50 else "alto" if pct < 75 else "crítico"
    d.rounded_rectangle([cx - 62, 366, cx + 62, 396], radius=15, fill=(88, 40, 130))
    d.text((cx, 381), f"nível {nivel}", font=f(B, 14), fill=(240, 171, 252), anchor="mm")
    perms = [("Localização precisa", 10), ("Microfone", 9), ("Câmera", 8),
             ("Contatos", 8), ("Rastreamento", 8), ("Notificações", 3)]
    vidro(d, [354, 146, 784, 424])
    d.text((380, 164), "PERMISSÕES DO APP", font=f(B, 13), fill=(240, 171, 252))
    for i, (nome, peso) in enumerate(perms):
        y = 196 + i * 38
        ligada = i < ligadas
        d.rounded_rectangle([380, y, 426, y + 25], radius=12,
                            fill=(168, 85, 247) if ligada else (255, 255, 255, 36))
        bx = 404 if ligada else 384
        d.ellipse([bx, y + 3, bx + 19, y + 22], fill=(255, 255, 255))
        d.text((440, y + 12), nome, font=f(R, 15), fill=(245, 232, 255), anchor="lm")
        d.text((756, y + 12), str(peso), font=f(B, 17), fill=(232, 121, 249), anchor="mm")
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    cena(55, 6).save(os.path.join(ASSETS, "print.png"))
    quadros = [cena(p, n) for p, n in
               [(55, 6), (55, 6), (44, 5), (35, 4), (26, 3), (17, 2), (11, 1), (11, 1)]]
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("assets do ara117 gerados")


if __name__ == "__main__":
    main()
