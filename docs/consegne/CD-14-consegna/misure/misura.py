#!/usr/bin/env python3
# Rende ogni tavola in Chrome senza interfaccia (Inter di sistema, poi Roboto) e ne misura i pezzi.
import json, subprocess, sys, os, re, html, math
ROOT = '/home/claude/cd14/root/project'; OUT = '/home/claude/cd14/misure'
JS = r'''<script>
(async()=>{ if(__ROBOTO__){await Promise.all(["400 13px Roboto","650 12.5px Roboto","700 12px Roboto","700 9.5px Roboto"].map(f=>document.fonts.load(f).catch(()=>[])));}
 await document.fonts.load("500 17px Fraunces").catch(()=>[]); await document.fonts.ready;
 const R=x=>+x.toFixed(2); const root=document.querySelector('[data-radice]'); const rb=root.getBoundingClientRect();
 const righe=el=>{const r=document.createRange();r.selectNodeContents(el);return [...new Set([...r.getClientRects()].filter(c=>c.width>0).map(c=>Math.round(c.top)))].length};
 const o={h:R(rb.height), fraunces:document.fonts.check("500 17px Fraunces"), fuori:[], tocco:[], pills:[], righe:[], filtri:[], storia:[], conta:[], eventi:[]};
 for(const el of root.querySelectorAll('*')){const b=el.getBoundingClientRect(); if(b.width&&(b.right>rb.right+0.5||b.left<rb.left-0.5)) o.fuori.push(el.tagName+':'+(el.textContent||'').trim().slice(0,30)+':'+R(b.right-rb.right));}
 for(const el of root.querySelectorAll('a,button,select,input')){const b=el.getBoundingClientRect(); if(el.tagName==='INPUT'||el.tagName==='SELECT'){const l=el.closest('label'); const lb=l.getBoundingClientRect(); o.tocco.push({t:el.tagName,txt:(el.getAttribute('aria-label')||''),w:R(lb.width),h:R(lb.height)});} else o.tocco.push({t:el.tagName,txt:el.textContent.trim().replace(/\s+/g,' ').slice(0,40),w:R(b.width),h:R(b.height)});}
 for(const g of root.querySelectorAll('[data-esiti]')){const ps=[...g.children]; o.pills.push({w:R(g.getBoundingClientRect().width),file:new Set(ps.map(p=>Math.round(p.getBoundingClientRect().top))).size,larghe:ps.map(p=>R(p.getBoundingClientRect().width))});}
 for(const g of root.querySelectorAll('[data-filtri]')) o.filtri.push({w:R(g.getBoundingClientRect().width),h:R(g.getBoundingClientRect().height)});
 for(const a of root.querySelectorAll('[data-riga]')){const b=a.getBoundingClientRect(); o.righe.push({id:a.dataset.riga,w:R(b.width),h:R(b.height),righeTesto:[...a.querySelectorAll('span > span')].map(s=>righe(s)).join(',')});}
 for(const s of root.querySelectorAll('[data-storia]')){const b=s.getBoundingClientRect(); o.storia.push({w:R(b.width),h:R(b.height)});}
 for(const e of root.querySelectorAll('[data-evento]')){const p=e.querySelectorAll('p')[1]; o.eventi.push({h:R(e.getBoundingClientRect().height),righe:righe(p)});}
 for(const c of root.querySelectorAll('[data-conta]')) o.conta.push({k:c.dataset.conta,t:c.textContent.trim()});
 o.listaN=[...root.querySelectorAll('[data-lista]')].map(l=>l.children.length);
 const d=document.createElement('pre');d.id='m';d.textContent=JSON.stringify(o);document.body.appendChild(d);})();
</script>'''
def run(file, roboto, w):
    src = open(f'{ROOT}/{file}').read()
    extra = '<style>[data-radice]{height:auto!important}</style>'
    if roboto: extra += '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap"><style>:root{--font-sans: Roboto, sans-serif !important}</style>'
    tmp = f'{ROOT}/_misura_{file}.html'
    open(tmp, 'w').write(src.replace('</body>', extra + JS.replace('__ROBOTO__', 'true' if roboto else 'false') + '</body>'))
    dom = subprocess.run(['timeout', '90', 'google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=15000', f'--window-size={w},1400', '--dump-dom', 'file://' + tmp], capture_output=True, text=True).stdout
    os.remove(tmp)
    return json.loads(html.unescape(re.search(r'<pre id="m">([^<]*)', dom).group(1)))
FILES = {'Main.dc.html': 375, 'Archivio.dc.html': 375, 'Storia-nuova.dc.html': 375, 'Storia-vecchia.dc.html': 375, 'Frasi.dc.html': 375, 'Stati.dc.html': 375, 'Scheda-cane.dc.html': 375, 'Largo.dc.html': 1365}
res = {f: {'inter': run(f, False, w), 'roboto': run(f, True, w)} for f, w in FILES.items()}
json.dump(res, open(f'{OUT}/misure-tavole.json', 'w'), ensure_ascii=False, indent=1)
if '--altezze' in sys.argv:
    json.dump({f: int(math.ceil(max(res[f]['inter']['h'], res[f]['roboto']['h']))) + 16 for f in FILES}, open(os.path.join(os.path.dirname(__file__), 'altezze.json'), 'w'))
for f in FILES:
    for c in ('inter', 'roboto'):
        r = res[f][c]
        minT = min(r['tocco'], key=lambda x: x['h']) if r['tocco'] else None
        print(f'## {f} [{c}] h={r["h"]} fraunces={r["fraunces"]} fuori={r["fuori"][:3]} tocco_min={minT} pills={r["pills"]} filtri={r["filtri"]} storia={r["storia"]} liste={r["listaN"]}')
        print('   righe:', [(x['id'], x['w'], x['h']) for x in r['righe']][:9])
        print('   eventi:', [(x['h'], x['righe']) for x in r['eventi']])
        print('   conta:', r['conta'])
