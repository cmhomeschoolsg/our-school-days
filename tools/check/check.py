"""Automatic check: opens the app the way each girl does and opens every job, book and screen on her list,
then each button inside it, and reports any error. Run after every change:
    python3 tools/check/check.py            (quick: every screen)
    python3 tools/check/check.py --deep     (also presses the buttons inside each screen)
Needs Playwright and Chrome (set CHROME to use a Chrome at another place). Prints OK or the list of problems."""
import asyncio, sys, os, re
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
URL = 'file://' + os.path.join(ROOT, 'index.html')
DEEP = '--deep' in sys.argv
# buttons a check must not press: they wipe, restore, sign out, record sound or open other pages
SKIP = re.compile(r'sync|pin|reset|restore|backup|signout|sign-out|logout|del|remove|clear|rec|mic|camera|photo|upload|file|pick|import|link|share|print|open-url|vidpick|wipe|forget', re.I)

def check_named_pages():
    """Every Strayer-Upton page in SUREF (btp.js: the pages a page of the book sends her on to) must be a page the app
    has (data/bt/su2p-N.bin), so a step never offers a page she cannot open (15 Dec 2026)."""
    import json
    src = open(os.path.join(ROOT, 'btp.js'), encoding='utf-8').read()
    m = re.search(r'var SUREF = (\{.*?\});\n', src)
    if not m: return ['btp.js: SUREF not found']
    ref = json.loads(re.sub(r'([{,]\s*)(\d+):', r'\1"\2":', m.group(1)))
    return ['Strayer-Upton p. %s sends her to p. %d, which is not in the app' % (k, n)
            for k, v in ref.items() for n in [int(k)] + v if not os.path.exists(os.path.join(ROOT, 'data', 'bt', 'su2p-%d.bin' % n))]

async def run():
    import subprocess
    miss = check_named_pages()
    if miss: print('\n'.join(miss)); sys.exit(1)
    if subprocess.run(['node', os.path.join(ROOT, 'tools', 'build-app.js'), '--check']).returncode: sys.exit(1)
    problems = []; opened = 0; pressed = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'])
        for who, label in [(w, w.title() + "'s list") for w in ('emma', 'emily')] + [('all', 'Everything')]:
            ctx = await b.new_context(viewport={'width': 820, 'height': 1180})
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e, w=who: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'net::' not in m.text and 'Failed to load resource' not in m.text and 'firebase' not in m.text.lower() else None)
            pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
            await pg.goto(URL); await pg.wait_for_timeout(1500)
            await pg.get_by_text(label, exact=False).first.click(); await pg.wait_for_timeout(800)
            st = pg.get_by_text(re.compile(r'^Start Day')).first
            if await st.count(): await st.click(); await pg.wait_for_timeout(800)
            def note(where):
                while errs: problems.append('%s · %s · %s' % (who, where, errs.pop(0)[:300]))
            note('opening the app')
            # every tab at the top, then the week page
            tabs = await pg.evaluate("()=>[...document.querySelectorAll('[data-act=tab]')].map(b=>b.getAttribute('data-v'))")
            targets = set()
            for t in tabs + ['week']:
                await pg.evaluate("v=>{var b=document.createElement('button');b.setAttribute('data-act','tab');b.setAttribute('data-v',v);document.querySelector('#app').appendChild(b);b.click();}", t)
                await pg.wait_for_timeout(300); note('tab ' + t)
                for v in await pg.evaluate("()=>[...document.querySelectorAll('[data-act=sheet]')].map(b=>b.getAttribute('data-v'))"):
                    if v: targets.add((t, v))
            for t, v in sorted(targets):
                await pg.evaluate("v=>{var b=document.createElement('button');b.setAttribute('data-act','sheet');b.setAttribute('data-v',v);document.querySelector('#app').appendChild(b);b.click();b.remove();}", v)
                await pg.wait_for_timeout(250); opened += 1
                if await pg.evaluate("()=>!document.querySelector('.scrim')"): problems.append('%s · sheet %s · did not open' % (who, v))
                note('sheet ' + v)
                if DEEP:
                    acts = await pg.evaluate("()=>[...document.querySelectorAll('.scrim [data-act]')].map((b,i)=>[i,b.getAttribute('data-act'),b.getAttribute('data-v')||''])")
                    for i, a, av in acts[:40]:
                        if SKIP.search(a): continue
                        try:
                            ok = await pg.evaluate("i=>{var b=[...document.querySelectorAll('.scrim [data-act]')][i]; if(!b) return false; b.click(); return true}", i)
                        except Exception as e:
                            problems.append('%s · sheet %s · button %s: %s' % (who, v, a, str(e)[:120])); break
                        if not ok: continue
                        pressed += 1; await pg.wait_for_timeout(120); note('sheet %s · button %s %s' % (v, a, av))
                        if await pg.evaluate("()=>!document.querySelector('.scrim')"):
                            await pg.evaluate("v=>{var b=document.createElement('button');b.setAttribute('data-act','sheet');b.setAttribute('data-v',v);document.querySelector('#app').appendChild(b);b.click();b.remove();}", v)
                            await pg.wait_for_timeout(150)
                await pg.keyboard.press('Escape'); await pg.evaluate("()=>{var s=document.querySelector('.scrim'); if(s) s.remove()}")
                await pg.wait_for_timeout(80)
            # settings
            cog = pg.locator('[data-act=settings]').first
            if await cog.count(): await cog.click(); await pg.wait_for_timeout(300); note('settings')
            await ctx.close()
        await b.close()
    print('opened %d screens%s' % (opened, ', pressed %d buttons' % pressed if DEEP else ''))
    if problems:
        print('PROBLEMS (%d):' % len(problems)); [print('  ' + x) for x in problems[:200]]
        sys.exit(1)
    print('OK')

asyncio.run(run())
