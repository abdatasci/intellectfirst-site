#!/usr/bin/env python3
"""IELTS Writing Task 1 process diagrams drawn like the real exam: a small line drawing for every stage, a short label
under it and arrows between the stages (director, 7 Dec 2026). Writes a/ielts/img/process/<id>.svg (used by the IELTS
Centre practice tasks) and, with --png, a PNG of each for the slide decks.

    python3 tools/ielts/process_svg.py [--png]
"""
import os, sys, json, math

OUT = 'a/ielts/img/process'
INK, GREY, LIGHT, PAPER = '#1F2937', '#9AA3AF', '#E5E7EB', '#FFFFFF'
BLUE, GREEN, BROWN, OLIVE, YEL, ORANGE, RED = '#9CC3E6', '#A7C98A', '#B08B63', '#7D8B3A', '#F2D27A', '#E9A15B', '#D96B5F'
SW = 2.2   # line width in the 120 x 90 drawing box

def P(d, fill='none', sw=SW, stroke=INK, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def R(x, y, w, h, fill=LIGHT, rx=2, sw=SW, stroke=INK):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def C(x, y, r, fill=LIGHT, sw=SW, stroke=INK):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def E(x, y, rx, ry, fill=LIGHT, sw=SW, stroke=INK):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def T(x, y, s, size=9, w='700', fill=INK, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" font-family="Arial, Helvetica, sans-serif">{s}</text>'
def L(x1, y1, x2, y2, sw=SW, stroke=INK):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round"/>'
def arrow_small(x1, y1, x2, y2, stroke=INK):
    a = math.atan2(y2 - y1, x2 - x1); h = 5
    p1 = (x2 - h * math.cos(a - .5), y2 - h * math.sin(a - .5)); p2 = (x2 - h * math.cos(a + .5), y2 - h * math.sin(a + .5))
    return L(x1, y1, x2, y2, 1.8, stroke) + P(f'M{p1[0]:.1f} {p1[1]:.1f} L{x2} {y2} L{p2[0]:.1f} {p2[1]:.1f}', sw=1.8, stroke=stroke)

# ---------- reusable pieces ----------
def ground(y=84): return L(4, y, 116, y, 1.6, GREY)
def lorry(x=8, y=34, load=''):
    return (R(x, y, 62, 34, LIGHT) + P(f'M{x+62} {y+34} V{y+12} H{x+84} L{x+96} {y+24} V{y+34} Z', '#FFFFFF') +
            R(x + 70, y + 15, 12, 9, BLUE, 1, 1.6) + C(x + 16, y + 40, 7, '#FFFFFF') + C(x + 50, y + 40, 7, '#FFFFFF') + C(x + 84, y + 40, 7, '#FFFFFF') + load)
def conveyor(y=60, x1=6, x2=114):
    s = R(x1, y, x2 - x1, 8, LIGHT, 4)
    for cx in range(x1 + 8, x2 - 4, 14): s += C(cx, y + 4, 2.2, '#FFFFFF', 1.4)
    return s + L(x1 + 10, y + 8, x1 + 6, 84, 1.8) + L(x2 - 10, y + 8, x2 - 6, 84, 1.8)
def bottle(x, y, s=1.0, fill=BLUE):
    w, h = 10 * s, 26 * s
    return P(f'M{x} {y+h} V{y+9*s} Q{x} {y+6*s} {x+3*s} {y+5*s} V{y+1*s} H{x+7*s} V{y+5*s} Q{x+w} {y+6*s} {x+w} {y+9*s} V{y+h} Z', fill, 1.8)
def shop(x=10, y=14, sign='SHOP'):
    s = R(x, y + 14, 100, 56, '#FFFFFF') + P(f'M{x-4} {y+14} L{x+8} {y} H{x+92} L{x+104} {y+14} Z', '#FFFFFF')
    for i in range(6): s += P(f'M{x-4+i*18} {y+14} L{x+8+i*15.5} {y}', sw=1.2)
    s += R(x + 8, y + 26, 34, 24, BLUE, 1, 1.6) + R(x + 60, y + 30, 26, 40, LIGHT) + T(x + 25, y + 66, sign, 8)
    return s
def flakes(x, y, n=7, col=BLUE):
    s = ''; import random; rnd = random.Random(n + x)
    for i in range(n):
        cx, cy = x + rnd.uniform(0, 26), y + rnd.uniform(0, 12)
        s += P(f'M{cx:.1f} {cy:.1f} l4 -2 l3 3 l-5 2 Z', col, 1.2)
    return s
def drops(x, y, n=3):
    return ''.join(P(f'M{x+i*9} {y+(i%2)*5} q3 5 0 7 q-3 -2 0 -7 Z', BLUE, 1.2) for i in range(n))
def tree(x, y, s=1.0, fruit=''):
    return (P(f'M{x} {y} V{y-22*s}', sw=4 * s, stroke=BROWN) + E(x, y - 34 * s, 24 * s, 18 * s, GREEN) + fruit)
def sack(x, y, label, w=30, h=36, fill=YEL):
    return (P(f'M{x} {y+h} Q{x-2} {y+8} {x+4} {y+4} L{x+2} {y} H{x+w-2} L{x+w-4} {y+4} Q{x+w+2} {y+8} {x+w} {y+h} Z', fill) +
            T(x + w / 2, y + h - 10, label, 6.5))
def flame(x, y):
    return P(f'M{x} {y} q-6 -8 0 -16 q2 6 5 4 q4 6 -5 12 Z', ORANGE, 1.4)
def steam(x, y, n=3):
    return ''.join(P(f'M{x+i*10} {y} q-4 -5 0 -10 q4 -5 0 -10', sw=1.6, stroke=GREY) for i in range(n))
def clock(x, y, r=9):
    return C(x, y, r, '#FFFFFF', 1.6) + L(x, y, x, y - r + 3, 1.6) + L(x, y, x + r - 4, y, 1.6)
def thermo(x, y, txt):
    return R(x, y, 6, 22, '#FFFFFF', 3, 1.4) + C(x + 3, y + 24, 5, RED, 1.4) + L(x + 3, y + 22, x + 3, y + 8, 2.4, RED) + T(x + 12, y + 14, txt, 7.5, anchor='start')
def machine(x=22, y=16, w=76, h=52, label=''):
    return R(x, y, w, h, LIGHT) + R(x + 8, y + 8, w - 16, h - 22, '#FFFFFF', 2, 1.6) + C(x + w - 10, y + h - 7, 3, ORANGE, 1.2) + (T(x + w / 2, y + h - 5, label, 7) if label else '')

# ---------- one drawing per stage (120 x 90 box) ----------
ICONS = {}
def icon(name):
    def f(fn): ICONS[name] = fn; return fn
    return f

@icon('caddy')
def _():
    return (ground() + P('M28 38 H92 L86 82 H34 Z', GREEN) + R(24, 30, 72, 10, '#FFFFFF', 3) + P('M50 30 Q60 18 70 30', sw=2) +
            P('M36 30 q6 -12 14 -6 q4 -10 12 -2 q8 -10 14 2', YEL, 1.6) + P('M70 22 q4 -8 10 -2', ORANGE, 1.4) + T(60, 64, 'FOOD WASTE', 7))
@icon('lorry')
def _(): return ground() + lorry(6, 30)
@icon('lorry_bottles')
def _(): return ground() + lorry(6, 30, ''.join(bottle(14 + i * 13, 18, .7, BLUE if i % 2 else GREEN) for i in range(4)))
@icon('lorry_olives')
def _(): return ground() + lorry(6, 30, ''.join(C(16 + i * 9, 26 + (i % 2) * 3, 4, OLIVE, 1.2) for i in range(6)))
@icon('lorry_pellets')
def _(): return ground() + lorry(6, 30, sack(16, 10, '', 26, 24, LIGHT) + sack(44, 12, '', 22, 22, LIGHT) + T(29, 28, 'pellets', 6))
@icon('sort_waste')
def _():
    return (conveyor(58) + P('M24 58 q4 -10 12 -4 q6 -8 12 2 Z', BROWN, 1.4) + bottle(60, 30, .9, BLUE) + R(84, 44, 14, 14, GREY, 2, 1.6) +
            P('M56 10 q8 4 8 18', sw=2) + P('M62 6 h10 v6 h-10 z', '#FFFFFF', 1.6) + T(91, 40, 'metal', 6, '400') + T(66, 26, 'plastic', 6, '400', anchor='end'))
@icon('shredder')
def _():
    s = P('M30 10 H90 L80 34 H40 Z', '#FFFFFF') + R(36, 34, 48, 26, LIGHT)
    for i in range(6): s += P(f'M{40+i*7} 40 l3 6 l3 -6', sw=1.4)
    s += C(48, 52, 5, '#FFFFFF', 1.4) + C(72, 52, 5, '#FFFFFF', 1.4) + flakes(46, 66, 8, BROWN)
    return ground() + s
@icon('shredder_flakes')
def _():
    s = P('M30 10 H90 L80 34 H40 Z', '#FFFFFF') + bottle(48, 2, .7) + bottle(62, 4, .7, GREEN) + R(36, 34, 48, 26, LIGHT)
    for i in range(6): s += P(f'M{40+i*7} 40 l3 6 l3 -6', sw=1.4)
    return ground() + s + flakes(44, 66, 9, BLUE) + flakes(60, 68, 6, GREEN)
@icon('mix_garden')
def _():
    return (ground() + P('M14 84 Q36 40 60 44 Q86 40 106 84 Z', BROWN, 2) + P('M30 62 q6 -10 12 0 M54 52 q6 -10 12 0 M74 62 q6 -10 12 0', sw=1.6, stroke=GREEN) +
            P('M40 70 l6 -6 M66 72 l6 -6', sw=1.6, stroke=YEL) + P('M92 30 a14 14 0 1 1 -20 -10', sw=1.8) + P('M70 16 l2 6 l6 -2', sw=1.8) + T(60, 20, '+ leaves, grass', 7, anchor='end'))
@icon('tunnel')
def _():
    return (ground() + P('M10 84 V48 Q60 6 110 48 V84', LIGHT) + P('M22 84 V54 Q60 22 98 54 V84', '#FFFFFF', 1.6) +
            P('M36 82 q-4 -8 0 -16 M50 82 q-4 -8 0 -16 M64 82 q-4 -8 0 -16', sw=1.6, stroke=ORANGE) + thermo(74, 52, '60°C') + T(60, 18, '2 weeks', 7.5))
@icon('windrow')
def _():
    return (ground() + C(100, 16, 8, YEL, 1.6) + P('M6 84 Q24 56 42 84 Z', BROWN) + P('M40 84 Q60 52 80 84 Z', BROWN) + P('M78 84 Q96 60 114 84 Z', BROWN) +
            P('M50 40 a12 12 0 1 1 20 6', sw=1.8) + P('M72 40 l-2 7 l-6 -3', sw=1.8) + T(28, 26, '8 weeks', 7.5))
@icon('screen')
def _():
    s = ground() + P('M14 26 L104 46 L104 60 L14 40 Z', '#FFFFFF')
    for i in range(9): s += L(22 + i * 10, 28 + i * 2.2, 22 + i * 10, 42 + i * 2.2, 1.2)
    s += P('M22 20 q6 -6 12 0 q6 -6 12 0', BROWN, 1.4) + flakes(40, 66, 7, BROWN) + C(108, 70, 5, GREY, 1.4) + C(112, 78, 4, GREY, 1.4) + arrow_small(60, 52, 60, 64)
    return s
@icon('bags')
def _(): return ground() + sack(18, 36, 'COMPOST', 34, 46, '#C9A77A') + sack(58, 40, 'COMPOST', 30, 42, '#C9A77A') + P('M98 84 V58', sw=2, stroke=GREEN) + P('M98 64 q-10 -4 -10 -12 q8 0 10 8 q2 -10 12 -10 q0 10 -12 14', GREEN, 1.4)
@icon('harvest')
def _():
    f = ''.join(C(x, y, 2.6, OLIVE, 1) for x, y in [(44, 26), (54, 34), (64, 22), (72, 32), (50, 18), (60, 40)])
    return ground() + tree(58, 70, 1.0, f) + P('M20 76 L96 76 L104 84 L12 84 Z', '#FFFFFF', 1.6) + ''.join(C(30 + i * 9, 79, 2.4, OLIVE, 1) for i in range(7)) + P('M86 46 l8 -4 M86 52 l9 0', sw=1.6, stroke=GREY)
@icon('wash')
def _():
    return (ground() + R(18, 50, 84, 22, LIGHT, 10) + ''.join(C(30 + i * 10, 56, 3.2, OLIVE, 1) for i in range(7)) +
            R(40, 10, 40, 8, '#FFFFFF') + drops(42, 22, 4) + P('M92 30 l10 -10 M96 38 l12 -4', sw=1.6, stroke=GREEN) + T(104, 46, 'leaves', 6, '400'))
@icon('crusher')
def _():
    return (ground() + R(20, 58, 80, 24, LIGHT, 4) + E(60, 60, 34, 8, '#B9C26E') + R(34, 26, 16, 32, '#FFFFFF', 6) + R(70, 26, 16, 32, '#FFFFFF', 6) +
            L(42, 26, 78, 26, 2.4) + L(60, 26, 60, 10, 2.4) + P('M66 8 a8 8 0 1 1 -12 0', sw=1.6) + T(60, 76, 'paste', 7))
@icon('mixer')
def _():
    return (ground() + P('M24 30 H96 V74 Q60 88 24 74 Z', LIGHT) + E(60, 30, 36, 7, '#B9C26E') + L(60, 8, 60, 62, 2.4) + P('M44 62 H76', sw=3) +
            R(52, 4, 16, 8, '#FFFFFF') + clock(104, 12, 8) + T(16, 14, '30–45 min', 7, anchor='start'))
@icon('centrifuge')
def _():
    return (ground() + R(36, 16, 48, 54, LIGHT, 8) + P('M46 40 a14 14 0 1 1 28 0', sw=1.8) + P('M70 34 l4 6 l-7 1', sw=1.8) +
            arrow_small(84, 30, 104, 22, OLIVE) + T(108, 18, 'oil', 7, anchor='middle') + arrow_small(84, 48, 104, 48, '#4A90C2') + T(106, 58, 'water', 6.5) +
            arrow_small(60, 70, 60, 80) + P('M40 84 Q50 74 60 82 Q70 74 80 84 Z', BROWN, 1.2) + T(28, 80, 'pomace', 6.5))
@icon('pomace')
def _():
    return (ground() + P('M10 84 Q34 50 58 84 Z', BROWN) + arrow_small(60, 64, 76, 50) + flame(88, 52) + flame(96, 54) + R(82, 54, 22, 6, GREY, 1, 1.2) +
            arrow_small(60, 72, 78, 74) + P('M96 84 V72', sw=2, stroke=GREEN) + P('M96 74 q-8 -2 -8 -10 q8 2 8 8 q2 -8 10 -8 q-2 8 -10 10', GREEN, 1.2) + T(92, 40, 'fuel', 6.5, anchor='start') + T(108, 66, 'fertiliser', 6, anchor='start'))
@icon('tanks')
def _():
    s = ground()
    for x in (14, 48, 82):
        s += R(x, 18, 26, 58, '#DDE3EA', 6) + P(f'M{x} {48} H{x+26} V{70} Q{x+13} {74} {x} {70} Z', '#C5CF6E', 1.4) + L(x + 6, 76, x + 4, 84, 1.8) + L(x + 20, 76, x + 22, 84, 1.8)
    return s + T(60, 12, 'several weeks', 7.5)
@icon('bottling')
def _():
    s = ground() + P('M14 10 H44 L34 30 H24 Z', '#FFFFFF') + P('M18 14 H40', sw=1.2) + L(29, 30, 29, 40, 1.8) + drops(26, 40, 1)
    for i, x in enumerate((44, 62, 80, 98)): s += P(f'M{x} 84 V52 Q{x} 46 {x+4} 44 V34 H{x+8} V44 Q{x+12} 46 {x+12} 52 V84 Z', '#3F4A2A', 1.8)
    return s + conveyor(84 - 2, 36, 114).replace('V84', '') + T(30, 58, 'filter', 6.5)
@icon('distribute')
def _(): return ground() + shop(8, 10, 'SHOP') + ''.join(P(f'M{24+i*6} 46 V38 h3 V46 Z', '#3F4A2A', 1) for i in range(4))
@icon('silo')
def _():
    s = ground()
    for x in (14, 64):
        s += P(f'M{x} 30 Q{x+20} 10 {x+40} 30 V64 L{x+27} 76 H{x+13} L{x} 64 Z', LIGHT) + L(x + 20, 76, x + 20, 84, 2) + T(x + 20, 50, 'FLOUR', 7)
    return s
@icon('dough')
def _():
    return (ground() + P('M20 40 H100 L92 80 H28 Z', LIGHT) + E(60, 46, 34, 8, '#F3E3B5') + L(60, 6, 60, 50, 2.4) + P('M50 50 q10 6 20 0', sw=2.4) +
            P('M16 16 h12 l-4 10 h-4 z', BLUE, 1.4) + T(22, 34, 'water', 6) + P('M92 12 h12 v14 h-12 z', YEL, 1.4) + T(98, 34, 'oil', 6))
@icon('rollers')
def _():
    return (ground() + C(40, 34, 14, LIGHT) + C(40, 62, 14, LIGHT) + C(40, 34, 3, INK, 1) + C(40, 62, 3, INK, 1) + P('M4 44 Q20 46 26 48', '#F3E3B5', 4, '#D9C07E') +
            R(54, 46, 62, 4, '#F3E3B5', 1, 1.4) + P('M34 22 a8 8 0 0 1 12 0', sw=1.4) + P('M46 74 a8 8 0 0 1 -12 0', sw=1.4))
@icon('cutter')
def _():
    s = ground() + R(8, 56, 104, 6, LIGHT, 1, 1.4) + C(60, 32, 18, '#FFFFFF')
    for a in range(0, 360, 30):
        r = math.radians(a); s += L(60 + 18 * math.cos(r), 32 + 18 * math.sin(r), 60 + 23 * math.cos(r), 32 + 23 * math.sin(r), 1.6)
    for i in range(6): s += P(f'M{70+i*6} 66 q2 6 0 12 q-2 4 0 6', sw=1.4, stroke='#C9A34A')
    return s + R(10, 50, 40, 6, '#F3E3B5', 1, 1.4)
@icon('steam')
def _():
    return ground() + R(22, 40, 76, 40, LIGHT, 4) + P('M30 52 q6 6 12 0 q6 -6 12 0 q6 6 12 0 q6 -6 12 0 q6 6 12 0', sw=1.6, stroke='#C9A34A') + steam(38, 34, 4) + R(18, 36, 84, 6, '#FFFFFF', 2, 1.6)
@icon('moulds')
def _():
    s = ground() + conveyor(66)
    for x in (24, 52, 80):
        s += E(x + 8, 56, 12, 6, '#F3E3B5') + P(f'M{x-2} 52 q4 4 10 0 q6 -4 10 0', sw=1.2, stroke='#C9A34A')
    return s + R(46, 8, 28, 16, '#FFFFFF') + L(60, 24, 60, 40, 2) + P('M48 40 H72 V46 H48 Z', LIGHT, 1.6)
@icon('fry')
def _():
    s = ground() + P('M18 40 H102 L94 76 H26 Z', '#F2D27A') + R(14, 34, 92, 8, LIGHT, 2)
    for x in (34, 56, 78): s += E(x + 4, 52, 10, 5, '#E0B35A', 1.4)
    s += ''.join(C(30 + i * 12, 64, 2, '#FFFFFF', 1) for i in range(6)) + flame(40, 84) + flame(60, 84) + flame(80, 84)
    return s.replace(ground(), '') + L(4, 86, 116, 86, 1.6, GREY)
@icon('cool')
def _():
    s = ground() + conveyor(66)
    for x in (24, 52, 80): s += E(x + 8, 60, 12, 6, '#E0B35A')
    s += C(60, 26, 16, '#FFFFFF') + C(60, 26, 3, INK, 1)
    for a in (0, 120, 240):
        r = math.radians(a); s += P(f'M60 26 Q{60+14*math.cos(r+0.6):.1f} {26+14*math.sin(r+0.6):.1f} {60+15*math.cos(r):.1f} {26+15*math.sin(r):.1f} Z', BLUE, 1.2)
    return s + P('M84 18 q6 4 0 8 M90 16 q8 6 0 12', sw=1.4, stroke=GREY)
@icon('cups')
def _():
    return (ground() + P('M34 34 H86 L80 82 H40 Z', '#FFFFFF') + R(32, 28, 56, 8, LIGHT, 2) + P('M40 34 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0', sw=1.4, stroke='#C9A34A') +
            C(14, 22, 5, RED, 1.2) + C(22, 14, 4, GREEN, 1.2) + T(16, 38, 'veg', 6) + R(98, 6, 12, 16, YEL, 2, 1.4) + T(104, 30, 'flavour', 6) + arrow_small(22, 26, 34, 34) + arrow_small(98, 22, 88, 32))
@icon('pack')
def _():
    s = ground() + R(10, 46, 46, 36, '#C9A77A') + P('M10 46 L20 36 H66 L56 46', '#D9BE96', 1.6) + P('M56 46 L66 36 V72 L56 82', '#B79466', 1.6)
    for x in (72, 92):
        s += P(f'M{x} 82 L{x+2} 54 H{x+16} L{x+18} 82 Z', '#FFFFFF') + R(x + 1, 50, 18, 5, LIGHT, 1, 1.2) + R(x + 3, 62, 14, 8, RED, 1, 1)
    return s + T(33, 68, 'NOODLES', 6.5)
@icon('buy')
def _():
    return (ground() + C(34, 20, 8, '#FFFFFF') + P('M34 28 V58 M34 58 L26 82 M34 58 L42 82 M34 38 L22 50 M34 38 L48 44', sw=2.4) +
            bottle(48, 30, .9, BLUE) + R(66, 26, 46, 56, '#FFFFFF') + L(66, 44, 112, 44, 1.4) + L(66, 62, 112, 62, 1.4) +
            ''.join(bottle(70 + i * 10, 30 + 18 * j, .45, BLUE if (i + j) % 2 else GREEN) for i in range(4) for j in range(3)))
@icon('bin')
def _():
    return (ground() + P('M34 30 H86 L80 82 H40 Z', '#4A90C2') + R(30, 22, 60, 10, '#3B7AB0', 2) + P('M52 46 l8 -8 l8 8 M60 38 v24 M50 62 h20', sw=2, stroke='#FFFFFF') +
            bottle(70, 2, .7, BLUE) + arrow_small(70, 4, 62, 18))
@icon('sort_bottles')
def _():
    s = conveyor(60)
    for i, c in enumerate((BLUE, GREEN, '#FFFFFF', BLUE, GREEN)): s += bottle(12 + i * 18, 34, .9, c)
    return s + T(60, 82, 'by type and colour', 6.5)
@icon('wash_bottles')
def _():
    s = ground() + R(14, 48, 92, 34, BLUE, 4) + P('M14 58 q10 -6 20 0 q10 6 20 0 q10 -6 20 0 q10 6 20 0 q10 -6 12 -2', sw=1.4, stroke='#FFFFFF')
    s += bottle(28, 36, .8, '#FFFFFF') + bottle(54, 38, .8, '#FFFFFF') + bottle(80, 36, .8, '#FFFFFF') + R(36, 10, 48, 8, '#FFFFFF') + drops(40, 22, 5)
    return s + P('M100 22 h10 v8 h-10 z', '#FFFFFF', 1.2) + T(105, 40, 'labels', 6)
@icon('pellets')
def _():
    s = ground() + R(10, 36, 50, 30, LIGHT, 4) + flame(26, 80) + flame(42, 80) + R(60, 46, 26, 10, '#FFFFFF', 2) + T(35, 54, 'MELT', 7)
    for i in range(10): s += C(90 + (i % 4) * 6, 62 + (i // 4) * 6, 2.6, BLUE if i % 2 else GREEN, 1)
    return s + arrow_small(86, 51, 94, 58) + flakes(16, 20, 6, BLUE)
@icon('products')
def _():
    return (ground() + bottle(12, 40, 1.3, BLUE) + P('M34 34 L46 28 H62 L74 34 L68 46 L64 44 V82 H44 V44 L40 46 Z', '#FFFFFF') +
            P('M84 54 H112 M86 54 V82 M110 54 V82 M84 66 H112 M88 54 L92 34 H106 L110 54', sw=2) + T(54, 64, 'T-shirt', 6))
@icon('shop_bottles')
def _(): return ground() + shop(8, 10, 'SHOP') + ''.join(bottle(20 + i * 8, 38, .45, BLUE if i % 2 else GREEN) for i in range(4))


PINK = '#F4B6C8'
@icon('gum_melt')
def _():
    return (ground() + P('M28 40 H92 V74 Q60 82 28 74 Z', LIGHT) + E(60, 40, 32, 6, PINK) + flame(44, 84) + flame(60, 84) + flame(76, 84) +
            ''.join(R(36 + i * 14, 20 - (i % 2) * 6, 10, 7, PINK, 1, 1.2) for i in range(4)) + arrow_small(60, 22, 60, 34) + T(100, 30, 'heat', 7))
@icon('gum_strain')
def _():
    s = ground() + P('M24 22 H96 L72 50 H48 Z', '#FFFFFF') 
    for i in range(7): s += L(34 + i * 8, 24, 52 + i * 2.6, 48, 1)
    return s + P('M60 50 V58', sw=1.6) + drops(57, 60, 1) + P('M40 70 H80 L76 84 H44 Z', BLUE, 1.6) + T(100, 76, 'liquid', 6.5) + E(60, 22, 30, 4, PINK, 1.4)
@icon('gum_blend')
def _():
    return (ground() + P('M26 36 H94 V76 Q60 86 26 76 Z', LIGHT) + E(60, 36, 34, 6, PINK) + L(60, 10, 60, 64, 2.4) + P('M46 64 H74', sw=3) +
            R(8, 8, 12, 16, YEL, 2, 1.2) + R(24, 4, 12, 16, GREEN, 2, 1.2) + R(84, 6, 12, 16, BLUE, 2, 1.2) + arrow_small(22, 24, 34, 32) + arrow_small(92, 24, 84, 32) + T(14, 32, 'flavour', 5.5) + T(104, 30, 'sweet', 5.5))
@icon('gum_sheet')
def _():
    return (ground() + C(40, 34, 14, LIGHT) + C(40, 62, 14, LIGHT) + C(40, 34, 3, INK, 1) + C(40, 62, 3, INK, 1) + P('M4 44 Q20 44 26 48', PINK, 5, '#E58FA8') +
            R(54, 45, 62, 5, PINK, 1, 1.4) + P('M34 22 a8 8 0 0 1 12 0', sw=1.4) + P('M46 74 a8 8 0 0 1 -12 0', sw=1.4))
@icon('gum_cut')
def _():
    s = ground() + R(16, 50, 88, 26, PINK, 2)
    for i in range(1, 6): s += L(16 + i * 14.7, 50, 16 + i * 14.7, 76, 1.4)
    s += L(16, 63, 104, 63, 1.4) + R(30, 14, 60, 10, LIGHT, 2) + ''.join(L(36 + i * 10, 24, 36 + i * 10, 36, 1.6) for i in range(6)) + arrow_small(60, 38, 60, 48)
    return s
@icon('gum_break')
def _():
    s = ground()
    for i in range(3):
        for j in range(2): s += R(18 + i * 30 + (i * 2), 46 + j * 18 + (j * 2), 22, 12, PINK, 2, 1.6)
    return s + P('M30 30 l8 8 M90 30 l-8 8 M60 26 v10', sw=1.6, stroke=GREY)
@icon('gum_pack')
def _():
    s = conveyor(62)
    for x in (16, 44, 72): s += R(x, 46, 24, 14, '#FFFFFF', 2, 1.6) + P(f'M{x} 46 l12 7 l12 -7', sw=1.2) + R(x + 6, 50, 12, 6, PINK, 1, 1)
    return s + R(82, 10, 30, 22, LIGHT, 2) + T(97, 25, 'wrap', 7)

# ---------- the diagrams ----------
DIAGRAMS = {
  'T1-05': dict(title='Producing compost from household food waste', layout='snake', steps=[
    ('caddy', 'food waste in kitchen caddies'), ('lorry', 'collected and taken to the facility'), ('sort_waste', 'plastic and metal removed'),
    ('shredder', 'shredded'), ('mix_garden', 'mixed with garden waste'), ('tunnel', 'heated in tunnels (60°C, 2 weeks)'),
    ('windrow', 'turned and matured outdoors (8 weeks)'), ('screen', 'screened: large pieces removed'), ('bags', 'bagged and sold')]),
  'T1-16': dict(title='The production of extra virgin olive oil', layout='snake', steps=[
    ('harvest', 'harvesting (autumn): trees shaken onto nets'), ('lorry_olives', 'to the mill (within 24 hours)'), ('wash', 'leaves removed, olives washed'),
    ('crusher', 'crushing (with stones) into a paste'), ('mixer', 'slow mixing (30–45 minutes)'), ('centrifuge', 'centrifuge: oil, water and pomace'),
    ('pomace', 'pomace used as fuel or fertiliser'), ('tanks', 'settling in steel tanks'), ('bottling', 'filtered and bottled in dark glass'),
    ('distribute', 'labelled and sent to shops')]),
  'T1-21': dict(title='The manufacture of instant noodles', layout='snake', steps=[
    ('silo', 'flour stored in silos'), ('dough', 'mixed with water and oil (dough)'), ('rollers', 'rolled into thin sheets'),
    ('cutter', 'cut into strips'), ('steam', 'steamed'), ('moulds', 'moulded into round blocks'), ('fry', 'fried in oil'),
    ('cool', 'cooled and dried'), ('cups', 'cups filled: noodles, flavourings, vegetables'), ('pack', 'sealed, labelled and packed')]),
  'T1-25': dict(title='The plastic bottle recycling process', layout='cycle', steps=[
    ('buy', 'consumers buy drinks'), ('bin', 'empty bottles into recycling bins'), ('lorry_bottles', 'collected and taken to a recycling plant'),
    ('sort_bottles', 'sorted by type and colour'), ('wash_bottles', 'washed: labels and dirt removed'), ('shredder_flakes', 'shredded into flakes'),
    ('pellets', 'melted and made into pellets'), ('lorry_pellets', 'pellets taken to manufacturers'), ('products', 'new products: bottles, clothing, garden furniture'),
    ('shop_bottles', 'sold in shops')]),
  # Cambridge Vocabulary for IELTS Unit 23, Ex 2.1 p.121 (redrawn for the V23 slides)
  'GUM': dict(title='How chewing gum is made', layout='snake4', steps=[
    ('gum_melt', 'melting: pieces of gum heated'), ('gum_strain', 'straining: liquid removed'), ('gum_blend', 'blending: flavourings, softeners, sweeteners added'),
    ('gum_sheet', 'sheeting: rollers flatten the gum'), ('gum_cut', 'cutting into rectangles'), ('gum_break', 'breaking into separate pieces'),
    ('gum_pack', 'packaging: wrapped on a conveyor belt')]),
}

def wrap(t, n=19):
    out, cur = [], ''
    for w in t.split():
        if cur and len(cur) + 1 + len(w) > n: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    if cur: out.append(cur)
    return out[:4]

# Director, 11 Dec 2026: "make the diagram better view and quality" — bigger pictures and labels, 4 stages per row,
# so the words stay readable when the diagram fills the narrow question column (about 700 px wide).
CW, CH = 270, 300         # one stage cell
IW, IH = 232, 174          # drawing inside it (scaled from 120 x 90)
def cell(x, y, n, ic, label):
    s = f'<g transform="translate({x + (CW - IW) / 2:.1f},{y + 6}) scale({IW/120:.4f})">{ICONS[ic]()}</g>'
    s += f'<circle cx="{x+20}" cy="{y+22}" r="17" fill="{INK}"/>' + T(x + 20, y + 29, str(n), 19, '700', '#FFFFFF')
    for i, ln in enumerate(wrap(label)):
        s += T(x + CW / 2, y + IH + 34 + i * 24, ln.replace('&', '&amp;'), 21, '600')
    return s
def big_arrow(x1, y1, x2, y2):
    a = math.atan2(y2 - y1, x2 - x1); h = 16
    p1 = (x2 - h * math.cos(a - .45), y2 - h * math.sin(a - .45)); p2 = (x2 - h * math.cos(a + .45), y2 - h * math.sin(a + .45))
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>' +
            f'<path d="M{p1[0]:.1f} {p1[1]:.1f} L{x2:.1f} {y2:.1f} L{p2[0]:.1f} {p2[1]:.1f} Z" fill="{INK}"/>')

def build(did):
    d = DIAGRAMS[did]; st = d['steps']; n = len(st); G = 40; GR = 56; pos = []
    if d['layout'] == 'cycle':
        # a loop: top row left→right, down the right side, bottom row right→left, up the left side
        cols = 4; top = list(range(cols)); rows = 3
        pts = [(c, 0) for c in range(cols)] + [(cols - 1, 1)] + [(c, 2) for c in range(cols - 1, -1, -1)] + [(0, 1)]
        pts = pts[:n] if n <= len(pts) else pts
        W, H = cols * (CW + G) - G + 40, rows * (CH + GR) - GR + 40
        for (c, r) in pts: pos.append((20 + c * (CW + G), 20 + r * (CH + GR)))
    else:
        cols = 4
        rows = math.ceil(n / cols)
        W, H = cols * (CW + G) - G + 40, rows * (CH + GR) - GR + 40
        for i in range(n):
            r, c = divmod(i, cols)
            if r % 2: c = cols - 1 - c          # snake: right to left on every second row
            pos.append((20 + c * (CW + G), 20 + r * (CH + GR)))
    body = f'<rect width="{W}" height="{H}" fill="{PAPER}"/>'   # the title is on the page or slide above the picture
    for i, (ic, lab) in enumerate(st):
        x, y = pos[i]; body += cell(x, y, i + 1, ic, lab)
    links = [(i, i + 1) for i in range(n - 1)] + ([(n - 1, 0)] if d['layout'] == 'cycle' else [])
    for a, b in links:
        (x1, y1), (x2, y2) = pos[a], pos[b]
        cx1, cy1, cx2, cy2 = x1 + CW / 2, y1 + CH / 2 - 20, x2 + CW / 2, y2 + CH / 2 - 20
        if abs(y1 - y2) < 1:   # same row
            d1 = 1 if x2 > x1 else -1
            body += big_arrow(cx1 + d1 * (CW / 2 - 4), cy1, cx2 - d1 * (CW / 2 - 4), cy2)
        else:                 # down or up between rows
            d1 = 1 if y2 > y1 else -1
            # in the gap between the rows, clear of the labels
            body += (big_arrow(cx1, y1 + CH - 2, cx2, y2 + 10) if d1 > 0 else big_arrow(cx1, y1 + 10, cx2, y2 + CH - 2))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{d["title"]}">{body}</svg>'

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for did in [k for k in DIAGRAMS if k.startswith('T1-')] if 'web' in sys.argv else DIAGRAMS:
        out = f'{OUT}/{did}.svg' if did.startswith('T1-') else f'tools/ielts/out/{did}.svg'
        os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w').write(build(did)); print('wrote', out)
