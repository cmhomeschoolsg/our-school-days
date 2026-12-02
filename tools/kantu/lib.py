# Small drawing kit for the 看图作文 picture sets: simple line pictures, like the ones in PSLE papers.
# Each picture is 400 x 300. Everything is drawn by hand here (no outside images).
import math
INK = '#222'
def g(*parts): return ''.join(parts)

# ---------- scenery ----------
def sky(c='#dff1ff'): return f'<rect x="0" y="0" width="400" height="300" fill="{c}"/>'
def ground(y=230, c='#cfe8b0'): return f'<rect x="0" y="{y}" width="400" height="{300-y}" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
def floor(y=230, c='#e8e2d6'): return f'<rect x="0" y="{y}" width="400" height="{300-y}" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
def sun(x=345, y=45): return f'<circle cx="{x}" cy="{y}" r="20" fill="#ffd84d" stroke="{INK}" stroke-width="1.5"/>' + ''.join(f'<line x1="{x+26*math.cos(a)}" y1="{y+26*math.sin(a)}" x2="{x+34*math.cos(a)}" y2="{y+34*math.sin(a)}" stroke="{INK}" stroke-width="1.5"/>' for a in [i*math.pi/4 for i in range(8)])
def cloud(x, y, s=1, c='#fff'):
    return f'<g transform="translate({x},{y}) scale({s})"><path d="M0 20 q0-18 18-18 q6-14 24-10 q16-8 26 8 q16 0 16 20 z" fill="{c}" stroke="{INK}" stroke-width="1.5"/></g>'
def raincloud(x, y, s=1): return cloud(x, y, s, '#9aa4ad')
def rain(n=40, seed=3, x0=0, x1=400, y0=40, y1=230):
    import random; r = random.Random(seed)
    return ''.join(f'<line x1="{(xx:=r.uniform(x0,x1))}" y1="{(yy:=r.uniform(y0,y1))}" x2="{xx-4}" y2="{yy+12}" stroke="#5b8fc7" stroke-width="1.6"/>' for _ in range(n))
def tree(x, y, s=1):
    return f'<g transform="translate({x},{y}) scale({s})"><rect x="-8" y="-70" width="16" height="70" fill="#a0703c" stroke="{INK}" stroke-width="1.5"/><circle cx="0" cy="-95" r="42" fill="#7cc35a" stroke="{INK}" stroke-width="1.5"/><circle cx="-30" cy="-75" r="24" fill="#7cc35a" stroke="{INK}" stroke-width="1.5"/><circle cx="30" cy="-75" r="24" fill="#7cc35a" stroke="{INK}" stroke-width="1.5"/></g>'
def hdb(x, y, w=150, h=170, c='#f4e3c3'):
    s = f'<rect x="{x}" y="{y-h}" width="{w}" height="{h}" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
    for r in range(int((h-40)//28)):
        for k in range(int(w//38)):
            s += f'<rect x="{x+10+k*38}" y="{y-h+12+r*28}" width="22" height="14" fill="#bcd9ee" stroke="{INK}" stroke-width="1"/>'
    return s
def voiddeck(y=230):   # pillars under a block
    s = f'<rect x="0" y="0" width="400" height="40" fill="#f4e3c3" stroke="{INK}" stroke-width="1.5"/>'
    for x in (30, 180, 330): s += f'<rect x="{x}" y="40" width="26" height="{y-40}" fill="#efe6d4" stroke="{INK}" stroke-width="1.5"/>'
    return s
def bench(x, y, w=110):
    return f'<rect x="{x}" y="{y-28}" width="{w}" height="8" fill="#b9874d" stroke="{INK}" stroke-width="1.5"/><line x1="{x+10}" y1="{y-20}" x2="{x+10}" y2="{y}" stroke="{INK}" stroke-width="3"/><line x1="{x+w-10}" y1="{y-20}" x2="{x+w-10}" y2="{y}" stroke="{INK}" stroke-width="3"/>'
def busstop(x, y):
    return (f'<rect x="{x}" y="{y-120}" width="130" height="10" fill="#7a8a99" stroke="{INK}" stroke-width="1.5"/>'
            f'<line x1="{x+8}" y1="{y-110}" x2="{x+8}" y2="{y}" stroke="{INK}" stroke-width="3"/><line x1="{x+122}" y1="{y-110}" x2="{x+122}" y2="{y}" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="{x+140}" y="{y-110}" width="34" height="22" fill="#fff" stroke="{INK}" stroke-width="1.5"/><text x="{x+157}" y="{y-94}" font-size="12" text-anchor="middle" font-family="sans-serif">BUS</text><line x1="{x+157}" y1="{y-88}" x2="{x+157}" y2="{y}" stroke="{INK}" stroke-width="2"/>')
def bus(x, y, w=230, door_open=False):
    s = f'<rect x="{x}" y="{y-110}" width="{w}" height="96" rx="10" fill="#f3c03a" stroke="{INK}" stroke-width="1.5"/>'
    for k in range(int((w-60)//42)): s += f'<rect x="{x+50+k*42}" y="{y-100}" width="34" height="30" fill="#bcd9ee" stroke="{INK}" stroke-width="1"/>'
    s += f'<rect x="{x+10}" y="{y-100}" width="30" height="{80}" fill="{"#555" if door_open else "#bcd9ee"}" stroke="{INK}" stroke-width="1.5"/>'
    s += f'<circle cx="{x+50}" cy="{y-12}" r="13" fill="#444" stroke="{INK}" stroke-width="1.5"/><circle cx="{x+w-45}" cy="{y-12}" r="13" fill="#444" stroke="{INK}" stroke-width="1.5"/>'
    return s
def clock(x, y, h=8, m=0, r=16):
    a1 = math.radians((h % 12 + m/60) * 30 - 90); a2 = math.radians(m*6 - 90)
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="1.5"/>'
            f'<line x1="{x}" y1="{y}" x2="{x+r*0.5*math.cos(a1)}" y2="{y+r*0.5*math.sin(a1)}" stroke="{INK}" stroke-width="2.2"/>'
            f'<line x1="{x}" y1="{y}" x2="{x+r*0.8*math.cos(a2)}" y2="{y+r*0.8*math.sin(a2)}" stroke="{INK}" stroke-width="1.5"/>')
def label(x, y, t, size=13): return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="middle" font-family="sans-serif" fill="{INK}">{t}</text>'
def bubble(x, y, w, h, t, tail=(0, 24), size=14):
    tx, ty = tail
    return (f'<path d="M{x-w/2+10} {y-h/2} h{w-20} q10 0 10 10 v{h-20} q0 10 -10 10 h{-w/2+10+tx+8} l{-8} {ty} l{-4} {-ty} h{-w/2+20-tx} q-10 0 -10 -10 v{-(h-20)} q0 -10 10 -10 z" fill="#fff" stroke="{INK}" stroke-width="1.5"/>'
            f'<text x="{x}" y="{y+5}" font-size="{size}" text-anchor="middle" font-family="sans-serif">{t}</text>')
def thought(x, y, inner):   # cloud bubble with something drawn inside
    return f'<ellipse cx="{x}" cy="{y}" rx="46" ry="30" fill="#fff" stroke="{INK}" stroke-width="1.5"/><circle cx="{x-30}" cy="{y+40}" r="6" fill="#fff" stroke="{INK}" stroke-width="1.5"/><circle cx="{x-40}" cy="{y+52}" r="3.5" fill="#fff" stroke="{INK}" stroke-width="1.5"/>' + inner
def motion(x, y, n=3, d=1):   # speed lines behind a runner
    return ''.join(f'<line x1="{x-d*10}" y1="{y+i*10}" x2="{x-d*32}" y2="{y+i*10}" stroke="{INK}" stroke-width="1.5"/>' for i in range(n))
def sweat(x, y): return f'<path d="M{x} {y} q-5 8 0 11 q5 -3 0 -11 z" fill="#8cc8f0" stroke="{INK}" stroke-width="1"/>'
def tears(x, y): return sweat(x, y) + sweat(x+16, y+2)
def marks(x, y, kind='!'):
    if kind == '!': return f'<text x="{x}" y="{y}" font-size="26" font-weight="bold" font-family="sans-serif" fill="#d33">!</text>'
    if kind == '?': return f'<text x="{x}" y="{y}" font-size="24" font-weight="bold" font-family="sans-serif" fill="#36c">?</text>'
    if kind == 'heart': return f'<path d="M{x} {y+6} q-10 -14 -16 -4 q-4 8 16 18 q20 -10 16 -18 q-6 -10 -16 4 z" fill="#f26" stroke="{INK}" stroke-width="1"/>'
    if kind == 'note': return f'<text x="{x}" y="{y}" font-size="20" font-family="sans-serif">♪</text>'
    return ''

# ---------- people ----------
# A person stands with feet at (x, y). s = size (1 adult, 0.78 child). Poses for arms and legs; face shows feeling.
def face(cx, cy, r, mood, look=0):
    e = ''
    ex = r*0.38; ey = cy - r*0.08
    lx = look*r*0.12
    if mood == 'shut': e += f'<path d="M{cx-ex-4} {ey} q4 3 8 0 M{cx+ex-4} {ey} q4 3 8 0" fill="none" stroke="{INK}" stroke-width="1.6"/>'
    else: e += f'<circle cx="{cx-ex+lx}" cy="{ey}" r="2.3" fill="{INK}"/><circle cx="{cx+ex+lx}" cy="{ey}" r="2.3" fill="{INK}"/>'
    my = cy + r*0.42; w = r*0.36
    if mood in ('happy', 'shut'): e += f'<path d="M{cx-w} {my-3} q{w} {r*0.32} {2*w} 0" fill="none" stroke="{INK}" stroke-width="1.8"/>'
    elif mood == 'laugh': e += f'<path d="M{cx-w} {my-4} q{w} {r*0.45} {2*w} 0 z" fill="#c33" stroke="{INK}" stroke-width="1.5"/>'
    elif mood in ('sad', 'cry'): e += f'<path d="M{cx-w} {my+3} q{w} {-r*0.28} {2*w} 0" fill="none" stroke="{INK}" stroke-width="1.8"/>'
    elif mood == 'shock': e += f'<ellipse cx="{cx}" cy="{my}" rx="{r*0.14}" ry="{r*0.2}" fill="#333"/>'
    elif mood == 'worry': e += f'<path d="M{cx-w} {my+2} q{w*0.5} -4 {w} 0 q{w*0.5} 4 {w} 0" fill="none" stroke="{INK}" stroke-width="1.6"/>'
    elif mood == 'angry': e += f'<path d="M{cx-w} {my+2} q{w} {-r*0.18} {2*w} 0" fill="none" stroke="{INK}" stroke-width="2"/>'
    else: e += f'<line x1="{cx-w*0.8}" y1="{my}" x2="{cx+w*0.8}" y2="{my}" stroke="{INK}" stroke-width="1.8"/>'
    if mood in ('worry', 'sad', 'cry'):
        e += f'<line x1="{cx-ex-5}" y1="{ey-9}" x2="{cx-ex+4}" y2="{ey-12}" stroke="{INK}" stroke-width="1.5"/><line x1="{cx+ex+5}" y1="{ey-9}" x2="{cx+ex-4}" y2="{ey-12}" stroke="{INK}" stroke-width="1.5"/>'
    if mood == 'angry':
        e += f'<line x1="{cx-ex-5}" y1="{ey-12}" x2="{cx-ex+4}" y2="{ey-8}" stroke="{INK}" stroke-width="1.8"/><line x1="{cx+ex+5}" y1="{ey-12}" x2="{cx+ex-4}" y2="{ey-8}" stroke="{INK}" stroke-width="1.8"/>'
    if mood == 'cry': e += tears(cx-ex-2, ey+5)
    if mood in ('happy', 'laugh', 'shut'): e += f'<circle cx="{cx-ex-3}" cy="{my-5}" r="3.5" fill="#f7a8a8" opacity=".7"/><circle cx="{cx+ex+3}" cy="{my-5}" r="3.5" fill="#f7a8a8" opacity=".7"/>'
    return e

def person(x, y, s=1.0, shirt='#5b9bd5', pants='#334', hair='#222', mood='happy', arms='down', legs='stand',
           girl=False, old=False, flip=False, look=0, skin='#f6d2b0', hold=None, cap=None, skirt=None):
    H = 150*s; r = 15*s
    gy = y
    if legs == 'kneel': y = y + 34*s   # body lower: crouching
    hy = y - H + r            # head centre
    sh = hy + r + 6*s         # shoulders
    hip = sh + 46*s
    o = []
    sw = 3.2*s
    # legs
    L = 52*s
    legp = {'stand': [(-8, L), (8, L)], 'walk': [(-18, L*0.95), (16, L*0.95)], 'run': [(-30, L*0.75), (26, L*0.85)],
            'sit': [(-22, 4), (22, 4)], 'kneel': [(-6, L*0.55), (18, L*0.5)], 'jump': [(-14, L*0.7), (14, L*0.7)], 'fall': [(30, -10), (40, 8)]}[legs]
    for dx, dy in legp:
        fx = x + (dx if not flip else -dx)*s/s
        if legs == 'sit': o.append(f'<path d="M{x} {hip} l{(dx)*s} {0} l0 {28*s}" fill="none" stroke="{pants}" stroke-width="{sw*2.2}" stroke-linecap="round" stroke-linejoin="round"/>')
        elif legs == 'kneel': kx = x + (16 if dx > 0 else 8)*s*(-1 if flip else 1); o.append(f'<path d="M{x} {hip} L{kx} {hip + (gy-hip)*0.35} L{kx - (20 if dx > 0 else 10)*s*(-1 if flip else 1)} {gy}" fill="none" stroke="{pants}" stroke-width="{sw*2.2}" stroke-linecap="round" stroke-linejoin="round"/>')
        else: o.append(f'<line x1="{x}" y1="{hip}" x2="{x + (dx if not flip else -dx)*s}" y2="{hip + dy}" stroke="{pants}" stroke-width="{sw*2.2}" stroke-linecap="round"/>')
    # body
    if skirt or girl and not old:
        sk = skirt or shirt
        o.append(f'<path d="M{x-12*s} {sh} L{x+12*s} {sh} L{x+20*s} {hip+8*s} L{x-20*s} {hip+8*s} Z" fill="{sk}" stroke="{INK}" stroke-width="1.5"/>')
    else:
        o.append(f'<rect x="{x-13*s}" y="{sh}" width="{26*s}" height="{hip-sh+4*s}" rx="{8*s}" fill="{shirt}" stroke="{INK}" stroke-width="1.5"/>')
    # arms
    A = 40*s; f = -1 if flip else 1
    armp = {'down': [(-16, A), (16, A)], 'up': [(-20, -A), (20, -A)], 'wave': [(-16, A), (30, -A*0.8)], 'forward': [(-16, A), (38, 6)],
            'both_forward': [(34, 8), (40, 2)], 'hold': [(-14, A*0.7), (24, A*0.5)], 'run': [(-26, 20), (26, -10)], 'point': [(-16, A), (42, -14)],
            'head': [(-18, -6), (18, -6)], 'face': [(-8, -14), (8, -14)], 'pick': [(20, A*1.15), (30, A*1.1)], 'hug': [(22, 18), (30, 14)], 'reach_up': [(-16, A), (24, -A*1.05)]}[arms]
    for dx, dy in armp:
        if arms in ('head', 'face'):
            o.append(f'<path d="M{x + f*dx*0.6*s} {sh+4*s} q{f*dx*1.6*s} {14*s} {f*dx*0.5*s} {dy*s - 8*s}" fill="none" stroke="{skin}" stroke-width="{sw*1.8}" stroke-linecap="round"/>')
        else:
            o.append(f'<line x1="{x + f*(6 if dx > 0 else -6)*s}" y1="{sh+4*s}" x2="{x + f*dx*s}" y2="{sh + 4*s + dy}" stroke="{skin}" stroke-width="{sw*1.8}" stroke-linecap="round"/>')
            o.append(f'<line x1="{x + f*(6 if dx > 0 else -6)*s}" y1="{sh+4*s}" x2="{x + f*dx*s}" y2="{sh + 4*s + dy}" stroke="{INK}" stroke-width="0.6" stroke-linecap="round" opacity=".5"/>')
    # head
    o.append(f'<circle cx="{x}" cy="{hy}" r="{r}" fill="{skin}" stroke="{INK}" stroke-width="1.5"/>')
    hc = '#bbb' if old else hair
    if girl and not old:
        o.append(f'<path d="M{x-r} {hy+2} q0 {-r*1.3} {r} {-r*1.05} q{r} {-0.25*r} {r} {r*1.05} q-2 {-r*0.5} {-r*0.4} {-r*0.55} q{-r*0.6} {r*0.2} {-r*1.2} 0 q{-r*0.3} {r*0.2} {-r*0.4} {r*0.6}z" fill="{hc}" stroke="{INK}" stroke-width="1"/>')
        o.append(f'<path d="M{x+f*r*0.85} {hy-r*0.3} q{f*r*0.9} {r*0.4} {f*r*0.5} {r*1.4}" fill="none" stroke="{hc}" stroke-width="{5*s}" stroke-linecap="round"/>')
    else:
        o.append(f'<path d="M{x-r} {hy-1} q{r*0.1} {-r*1.15} {r} {-r*1.0} q{r*0.95} {-0.1*r} {r} {r*0.95} q{-r*0.5} {-r*0.45} {-r} {-r*0.4} q{-r*0.6} 0 {-r} {r*0.45}z" fill="{hc}" stroke="{INK}" stroke-width="1"/>')
    if cap: o.append(f'<path d="M{x-r} {hy-r*0.35} q{r} {-r*1.3} {2*r} 0 z" fill="{cap}" stroke="{INK}" stroke-width="1.2"/><rect x="{x+(f*r*0.6 if True else 0)-r*0.1}" y="{hy-r*0.42}" width="{r*0.9}" height="{r*0.2}" fill="{cap}" stroke="{INK}" stroke-width="1"/>')
    o.append(face(x, hy, r, mood, look*f if look else 0))
    if old and legs in ('stand', 'walk'): o.append(f'<line x1="{x - f*22*s}" y1="{sh+30*s}" x2="{x - f*26*s}" y2="{y}" stroke="#7a5a32" stroke-width="{3*s}"/>')
    return g(*o)

def ball(x, y, r=10, c='#e74'): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
def kite(x, y, s=1, tail=True):
    k = f'<g transform="translate({x},{y}) scale({s})"><path d="M0 -26 L18 0 L0 30 L-18 0 Z" fill="#e8483b" stroke="{INK}" stroke-width="1.5"/><line x1="0" y1="-26" x2="0" y2="30" stroke="{INK}"/><line x1="-18" y1="0" x2="18" y2="0" stroke="{INK}"/>'
    if tail: k += '<path d="M0 30 q8 10 0 20 q-8 10 0 20" fill="none" stroke="#e8483b" stroke-width="2"/>'
    return k + '</g>'
def string(x1, y1, x2, y2): return f'<path d="M{x1} {y1} Q{(x1+x2)/2} {max(y1,y2)} {x2} {y2}" fill="none" stroke="#555" stroke-width="1"/>'
def ladder(x, y, h=140):
    s = f'<line x1="{x}" y1="{y}" x2="{x+30}" y2="{y-h}" stroke="#8a6a3a" stroke-width="4"/><line x1="{x+28}" y1="{y}" x2="{x+58}" y2="{y-h}" stroke="#8a6a3a" stroke-width="4"/>'
    for k in range(1, 6): t = k/6; s += f'<line x1="{x+30*t}" y1="{y-h*t}" x2="{x+28+30*t}" y2="{y-h*t}" stroke="#8a6a3a" stroke-width="3"/>'
    return s
def wallet(x, y, c='#a0522d'): return f'<rect x="{x-10}" y="{y-7}" width="20" height="14" rx="2" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
def umbrella(x, y, c='#3a7bd5', r=30):
    return f'<path d="M{x-r} {y} q{r} {-r*1.2} {2*r} 0 q{-r/3} -6 {-r*2/3} 0 q{-r/3} -6 {-r*2/3} 0 q{-r/3} -6 {-r*2/3} 0z" fill="{c}" stroke="{INK}" stroke-width="1.5"/><line x1="{x}" y1="{y}" x2="{x}" y2="{y+40}" stroke="{INK}" stroke-width="2"/>'
def cat(x, y, s=1, c='#f0a040'):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="-10" rx="16" ry="10" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
            f'<circle cx="16" cy="-20" r="9" fill="{c}" stroke="{INK}" stroke-width="1.5"/><path d="M10 -27 l2 -8 l5 6 M18 -28 l5 -7 l2 8" fill="{c}" stroke="{INK}" stroke-width="1.2"/>'
            f'<circle cx="14" cy="-21" r="1.4" fill="{INK}"/><circle cx="20" cy="-21" r="1.4" fill="{INK}"/><path d="M-16 -12 q-12 -4 -10 -16" fill="none" stroke="{INK}" stroke-width="2"/></g>')
def drain(x, y, w=160, open_from=None):
    o = f'<rect x="{x}" y="{y}" width="{w}" height="30" fill="#4d4d4d" stroke="{INK}" stroke-width="1.5"/>'
    end = open_from if open_from is not None else x + w
    return o + ''.join(f'<line x1="{x+k}" y1="{y}" x2="{x+k}" y2="{y+30}" stroke="#aaa" stroke-width="2.5"/>' for k in range(6, int(end - x), 10))
def bin_(x, y, c='#2d7dd2', t=''):
    return f'<rect x="{x-18}" y="{y-46}" width="36" height="46" rx="4" fill="{c}" stroke="{INK}" stroke-width="1.5"/><rect x="{x-21}" y="{y-52}" width="42" height="8" fill="{c}" stroke="{INK}" stroke-width="1.5"/>' + (label(x, y-18, t, 9) if t else '')
def can(x, y, rot=0): return f'<rect x="{x-5}" y="{y-9}" width="10" height="16" rx="2" fill="#d44" stroke="{INK}" stroke-width="1.2" transform="rotate({rot} {x} {y})"/>'
def bottle(x, y, rot=0): return f'<path d="M{x-5} {y} v-16 l3 -5 v-5 h4 v5 l3 5 v16 z" fill="#bfe6f5" stroke="{INK}" stroke-width="1.2" transform="rotate({rot} {x} {y})"/>'
def paper(x, y): return f'<path d="M{x-7} {y} l4 -9 l7 3 l5 -6 l3 10 l-6 4 z" fill="#fff" stroke="{INK}" stroke-width="1.2"/>'
def track(y=230):
    return f'<rect x="0" y="{y}" width="400" height="{300-y}" fill="#d9765a" stroke="{INK}" stroke-width="1.5"/>' + ''.join(f'<line x1="0" y1="{y+k}" x2="400" y2="{y+k}" stroke="#fff" stroke-width="2"/>' for k in (22, 46))
def finish(x, y=230): return f'<line x1="{x}" y1="{y}" x2="{x}" y2="300" stroke="#fff" stroke-width="6"/><line x1="{x-20}" y1="{y-70}" x2="{x-20}" y2="{y}" stroke="{INK}" stroke-width="2"/><line x1="{x+20}" y1="{y-70}" x2="{x+20}" y2="{y}" stroke="{INK}" stroke-width="2"/><rect x="{x-20}" y="{y-70}" width="40" height="14" fill="#fff" stroke="{INK}"/>' + label(x, y-59, '终点', 11)
def medal(x, y): return f'<line x1="{x-6}" y1="{y-22}" x2="{x}" y2="{y-6}" stroke="#36c" stroke-width="3"/><line x1="{x+6}" y1="{y-22}" x2="{x}" y2="{y-6}" stroke="#36c" stroke-width="3"/><circle cx="{x}" cy="{y}" r="7" fill="#f5c542" stroke="{INK}" stroke-width="1.2"/>'
def counter(x, y, w=150, t=''):
    return f'<rect x="{x}" y="{y-70}" width="{w}" height="70" fill="#d8c5a8" stroke="{INK}" stroke-width="1.5"/><rect x="{x}" y="{y-150}" width="{w}" height="22" fill="#2d6a9f" stroke="{INK}" stroke-width="1.5"/>' + (f'<text x="{x+w/2}" y="{y-134}" font-size="13" text-anchor="middle" font-family="sans-serif" fill="#fff">{t}</text>' if t else '')
def door(x, y, w=60, h=120, c='#b48a5a'): return f'<rect x="{x}" y="{y-h}" width="{w}" height="{h}" fill="{c}" stroke="{INK}" stroke-width="1.5"/><circle cx="{x+w-10}" cy="{y-h/2}" r="3" fill="{INK}"/>'
def car(x, y, c='#c0392b'):
    return (f'<path d="M{x} {y-14} v-26 q0-8 8-8 h30 l20-22 h70 l22 22 h20 q8 0 8 8 v26 z" fill="{c}" stroke="{INK}" stroke-width="1.5"/>'
            f'<circle cx="{x+40}" cy="{y-12}" r="14" fill="#333" stroke="{INK}" stroke-width="1.5"/><circle cx="{x+140}" cy="{y-12}" r="14" fill="#333" stroke="{INK}" stroke-width="1.5"/>'
            f'<path d="M{x+64} {y-48} l16 -18 h26 v18 z M{x+112} {y-48} v-18 h20 l16 18 z" fill="#bcd9ee" stroke="{INK}" stroke-width="1"/>')
def box(x, y, w=40, h=30): return f'<rect x="{x}" y="{y-h}" width="{w}" height="{h}" fill="#d4a86a" stroke="{INK}" stroke-width="1.5"/><line x1="{x}" y1="{y-h}" x2="{x+w/2}" y2="{y-h-8}" stroke="{INK}" stroke-width="1.5"/><line x1="{x+w}" y1="{y-h}" x2="{x+w/2}" y2="{y-h-8}" stroke="{INK}" stroke-width="1.5"/>'
def towel(x, y): return f'<rect x="{x-16}" y="{y-10}" width="32" height="20" rx="4" fill="#f9e79f" stroke="{INK}" stroke-width="1.2"/>'

def svg(*parts, n=None):
    body = ''.join(parts)
    num = f'<circle cx="22" cy="22" r="14" fill="#fff" stroke="{INK}" stroke-width="1.5"/><text x="22" y="27" font-size="15" text-anchor="middle" font-family="sans-serif" font-weight="bold">{n}</text>' if n else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="#fff"/>{body}{num}<rect x="0.75" y="0.75" width="398.5" height="298.5" fill="none" stroke="{INK}" stroke-width="1.5"/></svg>'
def blank(n=6):
    return svg(f'<text x="200" y="160" font-size="60" text-anchor="middle" font-family="sans-serif" fill="#bbb">?</text>', n=n)
