# Original drawings for the B1 Unit 1 speaking session demo, drawn in code (no stock pictures, no image generator).
# python3 tools/speaking-demo/art.py <out-dir>   writes the SVG files; render.mjs turns them into WebP for demo/speaking-room/img/.
import sys, os, math
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
NAVY, GOLD, CREAM, TERRA, TEAL = '#0B1930', '#E4B54F', '#FBF6EA', '#C4583A', '#2F7F83'
FONT = "font-family=\"'Source Sans 3',Lato,Arial,sans-serif\""

def r(x, y, w, h, f, rx=0, extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" {extra}/>'
def p(d, f='none', s='none', sw=0, extra=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def el(x, y, a, b, f, extra=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" {extra}/>'
def g(x, y, s, body, rot=0): return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{body}</g>'
def tx(x, y, t, size, f=NAVY, w=800, a='middle'): return f'<text x="{x}" y="{y}" {FONT} font-weight="{w}" font-size="{size}" fill="{f}" text-anchor="{a}">{t}</text>'
def grad(i, a, b, x2=0, y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
def svg(name, w, h, body, defs=''):
    open(f'{OUT}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{body}</svg>')

# ---------- faces: origin = middle of the face, about 200 units tall ----------
def eye(x, y, look=(0, 0), wide=False, shut=False, lash='#2B1D18'):
    if shut: return p(f'M{x-15} {y} Q{x} {y+9} {x+15} {y}', s=lash, sw=5)
    b = 17 if wide else 12
    return el(x, y, 16, b, '#fff') + el(x + look[0], y + look[1], 7 if wide else 8, 7 if wide else 8, '#2A211F') + el(x + look[0] + 3, y + look[1] - 3, 2.4, 2.4, '#fff') + p(f'M{x-17} {y-b+5} Q{x} {y-b-7} {x+17} {y-b+5}', s=lash, sw=4)
def ben():
    s, sh, hair = '#E9B48F', '#D2946B', '#4A2E20'
    b = p('M-34 70 L-36 130 H36 L34 70Z', sh)
    b += el(-82, 6, 15, 22, sh) + el(82, 6, 15, 22, sh)
    b += p('M-80 -30 C-82 40 -58 98 0 100 C58 98 82 40 80 -30 C76 -104 -76 -104 -80 -30Z', s)
    b += p('M20 98 C64 84 82 34 80 -30 C74 20 62 66 20 98Z', sh, extra='opacity=".55"')
    b += p('M-86 -8 C-98 -86 -60 -122 -14 -116 C-6 -140 26 -132 24 -118 C74 -118 98 -78 86 -8 C80 -40 70 -54 54 -62 C30 -46 -22 -48 -48 -66 C-68 -54 -80 -36 -86 -8Z', hair)
    b += p('M-30 -114 L-48 -150 M2 -120 L6 -158 M36 -114 L60 -146', s=hair, sw=11)                       # hair on end
    b += p('M-56 -44 Q-36 -62 -16 -48', s=hair, sw=8) + p('M56 -44 Q36 -62 16 -48', s=hair, sw=8)
    b += eye(-34, -8, (2, 3), True) + eye(34, -8, (-2, 3), True)
    b += p('M-50 16 Q-34 24 -18 16 M50 16 Q34 24 18 16', s=sh, sw=4)                                    # tired lines
    b += p('M4 8 Q14 30 -4 34', s=sh, sw=6)
    b += p('M-28 62 Q-14 50 0 60 T28 58', s='#8A3F35', sw=7)                                            # wobbly mouth
    b += p('M-100 -60 q-14 22 0 32 q14 -10 0 -32Z M106 -30 q-12 20 0 28 q12 -8 0 -28Z', '#8CC4DD')      # sweat
    return b
def dana(talk=True):
    s, sh, hair = '#B97A52', '#9C6240', '#221817'
    b = p('M-66 -60 C-112 -10 -104 92 -78 128 L78 128 C104 92 112 -10 66 -60Z', hair)
    b += p('M-30 66 L-32 130 H32 L30 66Z', sh)
    b += p('M-74 -28 C-76 38 -54 92 0 94 C54 92 76 38 74 -28 C70 -98 -70 -98 -74 -28Z', s)
    b += p('M18 92 C60 80 76 32 74 -28 C68 18 58 62 18 92Z', sh, extra='opacity=".5"')
    b += p('M-80 20 C-100 -78 -50 -118 4 -114 C62 -116 98 -72 80 20 C76 -24 58 -52 22 -72 C0 -40 -52 -34 -72 -22 C-78 -8 -79 6 -80 20Z', hair)
    b += p('M10 -104 Q60 -98 74 -40', s='#4A3330', sw=7)
    b += p('M-50 -34 Q-32 -46 -16 -36', s=hair, sw=6) + p('M50 -34 Q32 -46 16 -36', s=hair, sw=6)
    b += eye(-32, -6, (3, 1)) + eye(32, -6, (3, 1))
    b += p('M3 8 Q12 26 -4 29', s=sh, sw=5)
    b += p('M-30 44 Q0 36 30 44 Q24 76 0 76 Q-24 76 -30 44Z', '#6E2A2A') + p('M-24 46 Q0 39 24 46 L21 54 H-21Z', '#fff') if talk else p('M-24 50 Q0 68 24 50', s='#7E3A34', sw=6)
    b += el(-50, 28, 12, 7, '#C4583A', 'opacity=".3"') + el(50, 28, 12, 7, '#C4583A', 'opacity=".3"')
    return b
def shelves(x, y, w, h):     # the pretend office: one drawing, on the sheet at the beach and on the office screen
    b = r(x, y, w, h, '#6B4A35')
    cols = ['#C4583A', '#E9DFC6', '#2F7F83', '#E4B54F', '#8FA7BE', '#0B1930', '#D98E6A', '#F4EEDF']
    n = 3; rh = h / n
    for j in range(n):
        b += r(x + 10, y + j * rh + 10, w - 20, rh - 18, '#4E3324')
        bx = x + 16; k = j * 3
        while bx < x + w - 38:
            bw = 16 + (k * 7) % 13; bh = (rh - 30) * (.72 + ((k * 5) % 4) * .08)
            b += r(round(bx, 1), round(y + (j + 1) * rh - 8 - bh, 1), bw, round(bh, 1), cols[(k * 3 + j) % 8], 2); bx += bw + 4; k += 1
    return b
def gull(flip=1):
    b = p('M-150 -20 C-110 -74 -50 -70 -8 -18 C38 -78 104 -84 150 -46 C104 -46 60 -20 34 18 C20 40 -20 42 -36 18 C-60 -14 -104 -30 -150 -20Z', '#fff')
    b += p('M150 -46 C104 -46 60 -20 34 18 C60 -4 100 -28 150 -46Z M-150 -20 C-104 -30 -60 -14 -36 18 C-62 -4 -104 -20 -150 -20Z', '#A9B8C6')
    b += p('M96 -73 Q126 -66 150 -46 Q120 -52 88 -46Z M-104 -52 Q-132 -42 -150 -20 Q-124 -32 -96 -34Z', '#33415A')
    b += el(2, 34, 30, 40, '#fff') + el(4, 66, 26, 24, '#fff') + el(-7, 62, 4.5, 4.5, NAVY) + el(15, 62, 4.5, 4.5, NAVY) + p('M-6 74 L14 74 L5 98Z', '#F0A32F') + p('M-15 54 L-2 57 M23 54 L10 57', s=NAVY, sw=4)
    return b
def clock(x, y, s=1):         # 4:55
    b = el(0, 0, 66, 66, NAVY) + el(0, 0, 55, 55, '#fff')
    b += ''.join(p(f'M{math.sin(a)*44:.1f} {-math.cos(a)*44:.1f} L{math.sin(a)*50:.1f} {-math.cos(a)*50:.1f}', s=NAVY, sw=4) for a in [i * math.pi / 6 for i in range(12)])
    ah, am = math.radians(147.5), math.radians(330)
    b += p(f'M0 0 L{math.sin(ah)*26:.1f} {-math.cos(ah)*26:.1f}', s=NAVY, sw=8) + p(f'M0 0 L{math.sin(am)*40:.1f} {-math.cos(am)*40:.1f}', s=TERRA, sw=5) + el(0, 0, 5, 5, NAVY)
    return g(x, y, s, b)
def bubble(x, y, w, h, t, f, tf='#fff', size=50, rot=0, tail=1):
    b = r(5, 8, w, h, '#0B1930', 26, 'opacity=".16"') + p(f'M{w*.5-16+tail*w*.22} {h-6} l{tail*30} 38 l{12 if tail>0 else -2} -40Z', f) + r(0, 0, w, h, f, 26) + tx(w / 2, h / 2 + size * .35, t, size, tf)
    return g(x, y, 1, b, rot)
def envelope(x, y, w, rot=0, f='#FFFDF7'):
    h = w * .62
    return g(x, y, 1, r(4, 7, w, h, NAVY, 8, 'opacity=".14"') + r(0, 0, w, h, f, 8) + p(f'M4 6 L{w/2} {h*.56} L{w-4} 6', s='#BFB49C', sw=5) + el(w - 6, 4, 17, 17, TERRA) + tx(w - 6, 13, '!', 26), rot)

# ---------- 1. the office, 4:55 p.m. ----------
def office():
    W, H = 1200, 900
    b = r(0, 0, W, H, 'url(#wall)')
    b += r(40, 60, 250, 330, '#fff', 8) + r(54, 74, 222, 302, 'url(#dusk)') + p('M54 300 V376 H276 V262 H232 V230 H196 V286 H160 V250 H120 V312 H88 V300Z', '#5F7894') + ''.join(r(x, y, 12, 14, '#F7DC94') for x, y in ((130, 266), (130, 296), (206, 250), (206, 282), (242, 282), (242, 312), (68, 320), (172, 306))) + p('M165 74 V376 M54 226 H276', s='#fff', sw=9)
    b += clock(400, 132)
    # screen: the same meeting, Dana "in the office", with a palm leaf in the corner
    b += r(842, 560, 60, 80, '#33415A') + r(772, 622, 200, 20, '#33415A', 8)
    b += r(666, 206, 440, 366, NAVY, 22)
    b += '<clipPath id="scr"><rect x="684" y="224" width="404" height="302" rx="8"/></clipPath><g clip-path="url(#scr)">' + shelves(684, 224, 404, 302)
    b += p('M1100 212 C1040 214 1000 236 972 280 C1010 262 1030 262 1046 268 C1030 290 1024 310 1026 336 C1046 304 1062 290 1080 284 C1080 306 1086 330 1100 344Z', '#3E9A63') + p('M1096 222 C1050 232 1010 250 982 274 M1092 232 C1060 262 1040 296 1030 328', s='#2B7548', sw=5)
    b += g(868, 420, .98, p('M-150 190 C-146 124 -84 104 -40 96 L0 130 L40 96 C84 104 146 124 150 190Z', NAVY) + p('M-40 96 L0 138 L40 96 L30 88 L-30 88Z', '#fff') + dana()) + '</g>'
    b += r(684, 486, 100, 40, NAVY, 0, 'opacity=".9"') + tx(734, 516, 'Dana', 32, '#fff', 700)
    # desk
    b += p('M0 640 H1200 V900 H0Z', '#B98254') + r(0, 640, W, 24, '#D09A6A') + r(0, 664, W, 8, '#8F5F3A')
    # Ben, behind the desk and the pile
    b += g(420, 470, 1.18, p('M-150 210 C-150 140 -92 122 -36 104 Q0 128 36 104 C92 122 150 140 150 210Z', '#5F8FB8') + p('M-36 104 L0 140 L36 104 L44 116 L10 156 L0 142 L-10 156 L-44 116Z', '#fff') + p('M-10 146 L10 146 L18 210 L-18 210Z', TERRA) + ben())
    b += g(452, 356, 1, r(-42, -40, 92, 84, '#F8D863', 3) + tx(4, 14, 'NOW!', 29, NAVY), 8)       # the note on the forehead
    # the pile
    for x, y, w, rot in ((90, 650, 190, -10), (250, 624, 180, 6), (560, 640, 190, -7), (420, 672, 200, 4), (170, 718, 200, 9), (330, 742, 200, -9), (540, 728, 200, 8), (30, 756, 190, 3), (706, 762, 180, -8)): b += envelope(x, y, w, rot)
    # the hand with the ringing phone, and the coffee that went cold
    b += p('M250 640 C214 600 206 560 214 520', s='#5F8FB8', sw=54) + g(208, 470, 1, r(-40, -84, 80, 142, '#15181F', 14) + r(-32, -72, 64, 116, '#9FD0DC', 6) + el(0, -14, 24, 24, '#2F9E5E') + p('M-11 -22 q2 20 20 22 l5 -8 l-8 -6 l-5 4 q-5 -3 -7 -9 l5 -4 l-4 -8Z', '#fff'), -12) + el(222, 508, 30, 26, '#E9B48F') + ''.join(p(f'M176 {480+i*16} h34', s='#D2946B', sw=5) for i in range(1))
    b += p('M134 420 q-22 -20 -14 -46 M112 446 q-40 -26 -30 -74 M262 384 q22 -10 22 -36', s=TERRA, sw=8)
    b += p('M936 690 h120 l-12 118 h-96Z', '#fff') + p('M1052 712 q50 0 38 40 q-10 28 -46 22', s='#fff', sw=14) + el(996, 692, 60, 14, '#5A3A28') + r(956, 742, 78, 32, GOLD, 4) + tx(995, 767, 'IDEAS', 25)
    # notifications
    b += bubble(500, 60, 170, 86, '99+', TERRA, size=58, rot=-6, tail=-1)
    b += bubble(730, 60, 410, 92, 'Quick question…', TEAL, size=48, rot=3, tail=-1)
    b += bubble(556, 566, 236, 82, 'URGENT', TERRA, size=52, rot=-5, tail=-1)
    b += bubble(40, 772, 330, 84, 'Any news???', NAVY, size=50, rot=-3)
    b += bubble(480, 774, 430, 84, 'One more thing…', GOLD, NAVY, size=48, rot=2, tail=-1)
    svg('office', W, H, b, grad('wall', '#E7EDF3', '#CBD8E4') + grad('dusk', '#F2B277', '#F8E2B4'))

# ---------- 2. the beach, 4:55 p.m. ----------
def beach():
    W, H = 1200, 900
    b = r(0, 0, W, H, 'url(#sky)') + el(980, 250, 66, 66, '#FFF4CF') + el(980, 250, 116, 116, '#FFF4CF', 'opacity=".35"')
    b += p('M700 400 Q820 330 960 376 T1200 352 V420 H700Z', '#8FB6AE')
    b += r(0, 400, W, 190, 'url(#sea)') + ''.join(p(f'M{x} {y} q{w/4} -9 {w/2} 0 t{w/2} 0', s='#fff', sw=5, extra='opacity=".55"') for x, y, w in ((40, 440, 120), (760, 446, 150), (980, 480, 130), (700, 520, 120), (1060, 540, 120), (20, 520, 110)))
    b += g(1080, 408, .9, p('M-50 0 H60 L40 26 H-32Z', TERRA) + p('M4 -4 V-110 L62 -8Z', '#fff') + p('M-4 -4 V-92 L-46 -8Z', '#F6E7C4'))
    b += p('M0 590 C200 560 420 566 640 582 S1040 566 1200 580 V900 H0Z', 'url(#sand)') + p('M0 590 C200 560 420 566 640 582 S1040 566 1200 580', s='#fff', sw=10, extra='opacity=".7"')
    # umbrella
    b += p('M700 790 L640 130', s='#EFE6D2', sw=16) + p('M330 260 C360 90 520 20 640 34 C780 30 920 120 940 300 Q880 262 816 288 Q744 238 664 268 Q580 220 500 262 Q416 226 330 260Z', TERRA) + p('M500 262 C520 130 580 60 636 34 C660 90 672 180 664 268 Q580 220 500 262Z M816 288 C800 160 730 70 640 34 C780 30 920 120 940 300 Q880 262 816 288Z', '#FFF3DC') + p('M636 34 l-4 -26', s='#EFE6D2', sw=12)
    # the pretend office: a sheet with bookshelves, pegged to an oar and the umbrella
    b += p('M150 800 L170 214', s='#A9764A', sw=16) + p('M136 214 q34 -92 68 0 l-14 44 h-40Z', '#C99561')
    b += '<g transform="rotate(-1.5 400 430)">' + r(178, 296, 470, 350, '#F4EEDF', 4) + shelves(190, 308, 446, 326) + p('M178 646 q30 26 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t50 0', '#F4EEDF') + ''.join(r(x, 280, 16, 40, GOLD, 4) for x in (190, 400, 618)) + '</g>'
    # Dana: smart on top, beach below, in a deck chair
    b += el(430, 822, 300, 30, '#C99F63', 'opacity=".5"')
    b += p('M262 500 L330 800 M560 800 L300 800', s='#8A5C38', sw=16) + p('M266 520 L330 760 L540 760 L560 720 L372 700 L330 500Z', '#2F7F83') + p('M290 512 L352 730 M312 506 L378 720', s='#F4EEDF', sw=10)
    b += p('M392 690 C470 670 560 676 600 712 L664 800', s='#B97A52', sw=48) + p('M380 700 C450 716 520 722 560 750 L590 816', s='#A96D47', sw=48)
    b += p('M268 650 H500 C540 656 566 676 572 704 L552 756 C480 756 360 764 288 742 Q262 700 268 650Z', GOLD) + ''.join(el(x, y, 11, 11, '#fff') for x, y in ((330, 728), (392, 738), (456, 726), (516, 736), (534, 696)))
    b += g(668, 812, 1, p('M-26 -18 Q30 -30 104 14 Q110 34 86 36 L-22 26Z', TERRA) + p('M8 -10 L88 20 M4 6 L78 30', s='#A3432B', sw=5)) + g(594, 832, 1, p('M-26 -18 Q30 -30 104 14 Q110 34 86 36 L-22 26Z', '#D9694A') + p('M8 -10 L88 20 M4 6 L78 30', s='#A3432B', sw=5))
    b += g(412, 470, 1.12, p('M-118 214 C-138 146 -90 110 -40 96 L0 132 L40 96 C90 110 138 146 118 214 Q0 240 -118 214Z', NAVY) + p('M-40 96 L0 138 L40 96 L30 88 L-30 88Z', '#fff') + p('M0 138 V224', s='#203650', sw=5) + dana())
    b += p('M516 600 C566 640 590 650 640 636', s='#16294A', sw=46) + el(652, 630, 25, 22, '#B97A52') + p('M664 612 l26 -20 M670 624 l32 -8', s='#B97A52', sw=13)
    # cool box desk and laptop, seen from the back
    b += el(886, 822, 206, 24, '#C99F63', 'opacity=".5"') + r(716, 670, 340, 150, '#3F86B8', 14) + r(706, 646, 360, 42, '#F4F8FB', 12) + r(716, 730, 340, 12, '#357299') + r(841, 756, 90, 22, '#F4F8FB', 10)
    b += p('M742 646 L760 500 H944 L962 646Z', '#C9D1DB') + p('M752 640 L768 510 H936 L952 640Z', '#DDE3EA') + el(852, 574, 19, 19, NAVY) + r(724, 638, 258, 12, '#9BA7B5', 6)
    # sandwich and gull
    b += p('M972 640 l70 0 l-20 -46Z', '#E8C68E') + p('M974 640 h68 l4 10 h-76Z', '#6FAE5A') + r(968, 650, 80, 10, '#E8C68E', 4)
    b += g(1052, 490, .96, gull(), 10)
    # sandcastle and bucket
    b += g(76, 0, 1, p('M1010 820 V766 h16 v-16 h18 v16 h16 v-16 h18 v16 h16 v-16 h18 v16 h14 V820Z', '#D9AF70') + p('M1010 820 V766 h14 V820Z', '#C4965A') + p('M1068 750 V704', s='#8A5C38', sw=6) + p('M1070 704 L1114 718 L1070 734Z', TERRA) + p('M1056 820 v-22 q12 -16 24 0 v22Z', '#B0844B'))
    # the watch time sign, the same minute as in the office
    b += p('M84 836 V700', s='#8A5C38', sw=14) + r(14, 640, 150, 78, '#FFF8E8', 10, 'stroke="#8A5C38" stroke-width="6"') + tx(89, 696, '4:55', 52)
    svg('beach', W, H, b, grad('sky', '#7FC4DE', '#FBE9C4') + grad('sea', '#2C8AA5', '#7CC9C8') + grad('sand', '#F6DDA6', '#E3BC7C'))

# ---------- 3. the promoted plant (invented headline) ----------
def plant():
    W, H = 1200, 720
    b = r(0, 0, W, H, 'url(#w)') + r(0, 520, W, 200, '#8A5C38') + r(0, 520, W, 20, '#A9764A')
    b += r(70, 70, 300, 210, '#fff', 8) + r(84, 84, 272, 182, '#9CCBDD') + p('M84 236 Q160 190 240 220 T356 206 V266 H84Z', '#7FAE8E') + p('M220 84 V266', s='#fff', sw=8)
    # employee of the month: 12 frames would be too small, 3 say it
    for i, x in enumerate((800, 930, 1060)): b += r(x, 80, 104, 132, NAVY, 6) + r(x + 9, 89, 86, 96, CREAM) + g(x + 52, 178, .3, p('M-60 0 L-48 -76 H48 L60 0Z', TERRA) + p('M0 -70 C-10 -150 -80 -180 -110 -170 C-90 -120 -50 -90 0 -70 C10 -160 70 -210 110 -196 C96 -130 50 -90 0 -70Z', '#3E9A63')) + tx(x + 52, 205, ('Oct', 'Nov', 'Dec')[i], 22, '#fff', 700)
    # chair
    b += p('M432 560 C410 330 440 170 600 164 C760 170 790 330 768 560Z', '#1D3357') + p('M462 540 C446 350 470 206 600 198 C730 206 754 350 738 540Z', '#29477A') + ''.join(el(x, y, 6, 6, '#1D3357') for x, y in ((540, 270), (600, 262), (660, 270), (540, 350), (600, 342), (660, 350)))
    # leaves
    leaf = lambda a, l, f, k: f'<g transform="rotate({a} 600 400)">' + p(f'M600 400 C{600-l*.3} {400-l*.4} {600-l*.26} {400-l*.85} 600 {400-l} C{600+l*.26} {400-l*.85} {600+l*.3} {400-l*.4} 600 400Z', f) + p(f'M600 396 V{400-l*.86}', s=k, sw=5) + '</g>'
    for a, l, f in ((-74, 230, '#2F7F4F'), (72, 236, '#2F7F4F'), (-46, 280, '#3E9A63'), (44, 286, '#3E9A63'), (-18, 318, '#54B277'), (20, 312, '#4AA56C')): b += leaf(a, l, f, '#256B41')
    b += p('M484 392 H716 L686 566 H514Z', TERRA) + p('M716 392 L686 566 H640 L664 392Z', '#A3432B') + r(468, 366, 264, 42, '#D9694A', 8)
    b += p('M600 408 L574 424 L592 446 L568 530 L600 560 L632 530 L608 446 L626 424Z', NAVY) + p('M586 470 l30 -14 M580 504 l42 -20', s=GOLD, sw=7)
    b += el(556, 452, 8, 10, NAVY) + el(644, 452, 8, 10, NAVY)
    # desk, name plate, mug
    b += r(300, 560, 600, 30, '#B98254', 6) + r(300, 586, 600, 134, '#8F5F3A') + r(420, 604, 360, 84, NAVY, 8) + tx(600, 660, 'MANAGER', 56, GOLD)
    b += p('M806 488 h76 l-8 72 h-60Z', '#fff') + p('M880 502 q32 0 24 26 q-6 18 -30 14', s='#fff', sw=10) + p('M330 560 v-54 h92 v54Z', '#F4EEDF') + p('M342 522 h68 M342 538 h50', s='#A9B3C0', sw=6)
    svg('plant', W, H, b, grad('w', '#F6E7C4', '#EBD3A0'))
office(); beach(); plant()
