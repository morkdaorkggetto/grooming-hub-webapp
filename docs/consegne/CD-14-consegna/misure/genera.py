#!/usr/bin/env python3
# CD-14 — genera le tavole .dc.html (markup statico, solo var(--token)) e canvas.json.
# Dati inventati. Data della scena: mercoledì 20 gennaio 2027.
import json, os, datetime as dt

ROOT = '/home/claude/cd14/root/project'
HF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'altezze.json')
H = json.load(open(HF)) if os.path.exists(HF) else {}

GG = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']
GGc = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
MMc = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
D = lambda s: dt.date.fromisoformat(s)
def lunga(s): d = D(s); return f'{GG[d.weekday()]} {d.day} {MM[d.month - 1]}'
def corta(s): d = D(s); return f'{GGc[d.weekday()]} {d.day} {MMc[d.month - 1]}'
def gm(s): d = D(s); return f'{d.day} {MMc[d.month - 1]}'
def ddmm(s): d = D(s); return f'{d.day:02d}/{d.month:02d}'
FASCIA = {'morning': 'mattina (9–13)', 'afternoon': 'pomeriggio (13–19)', 'flexible': 'mattina o pomeriggio', None: None}
def quando(data, fascia): f = FASCIA[fascia]; return f'{lunga(data)}, {f}' if f else lunga(data)
def slot(a): return f'{lunga(a[0])} alle {a[1]}'

# ── LE FRASI DELLA CRONOLOGIA (una per gesto) ──
def frase(ev):
    k = ev['k']
    if k == 'inviata':
        t = f'Richiesta inviata per {quando(ev["data"], ev.get("fascia"))} · {ev["servizio"]}.'
        if ev.get('nota'): t += ' Ha lasciato una nota sul manto.'
        return t, []
    if k == 'proposte':
        n = len(ev['alt']); giro = ev.get('giro', 1)
        t = f'Il salone ha proposto {"altre " if giro > 1 else ""}{"due" if n == 2 else "tre"} alternative' + (f' (giro {giro})' if giro > 1 else '') + ':'
        return t, [slot(a) for a in ev['alt']]
    if k == 'scelta':
        ordinale = ['la prima', 'la seconda', 'la terza'][ev['i']]
        return f'Il cliente ha scelto {ordinale}: {slot(ev["alt"])}.', []
    if k == 'rifiuta_alt':
        if ev.get('data'):
            return f'Il cliente ha rifiutato le alternative e ha indicato un’altra data: {quando(ev["data"], ev.get("fascia"))}.', []
        return 'Il cliente ha rifiutato le alternative, senza indicare un’altra data.', []
    if k == 'confermata':
        return f'Il salone ha confermato la richiesta: appuntamento {slot(ev["app"])}.', []
    if k == 'rifiutata':
        return 'Il salone ha rifiutato la richiesta.', []
    if k == 'ritirata':
        return 'Il cliente ha ritirato la richiesta.', []
    if k == 'eliminata':
        return f'La scheda di {ev["cane"]} è stata eliminata, e la richiesta con lei. Questa storia resta.', []
    if k == 'foto':
        return f'Inizio del registro. La richiesta in quel momento era {ev["stato"]}.', ev.get('righe', [])
    if k == 'altro':
        return 'Il salone ha aggiornato la richiesta.', []
    raise ValueError(k)
CHI = {'customer': 'Cliente', 'staff': 'Salone', 'system': 'Sistema'}

# ── I DATI INVENTATI ──
R = [
 dict(id='pixel-n', cane='Pixel', prop='Luca Prova', tel='333 000 0102', serv='Bagno', esito='confermata', chiusa='2026-12-18',
      arrivo='2026-12-18', chiesta=('2026-12-22', 'morning'), app=('2026-12-24', '15:00'), nuova=True,
      ev=[('2026-12-18', '09:12', 'customer', dict(k='inviata', data='2026-12-22', fascia='morning', servizio='Bagno', nota=True)),
          ('2026-12-18', '11:40', 'staff', dict(k='proposte', alt=[('2026-12-23', '09:30'), ('2026-12-24', '15:00')])),
          ('2026-12-18', '13:05', 'customer', dict(k='scelta', i=1, alt=('2026-12-24', '15:00'))),
          ('2026-12-18', '16:20', 'staff', dict(k='confermata', app=('2026-12-24', '15:00')))]),
 dict(id='zeta-n', cane='Zeta', prop='Sara Campione', tel='333 000 0103', serv='Bagno', esito='ritirata', chiusa='2027-01-09',
      arrivo='2027-01-08', chiesta=('2027-01-12', 'afternoon'), nuova=True,
      ev=[('2027-01-08', '19:02', 'customer', dict(k='inviata', data='2027-01-12', fascia='afternoon', servizio='Bagno')),
          ('2027-01-09', '08:15', 'customer', dict(k='ritirata'))]),
 dict(id='lampo-n', cane='Lampo', prop=None, tel=None, serv='Taglio', esito='eliminata', chiusa='2027-01-07',
      arrivo='2027-01-05', chiesta=('2027-01-14', 'flexible'), nuova=True, eliminato=True,
      ev=[('2027-01-05', '21:30', 'customer', dict(k='inviata', data='2027-01-14', fascia='flexible', servizio='Taglio')),
          ('2027-01-07', '10:02', 'staff', dict(k='eliminata', cane='Lampo'))]),
 dict(id='fiocco-n', cane='Fiocco', prop='Marta Esempio', tel='333 000 0101', serv='Taglio', esito='rifiutata', chiusa='2027-01-04',
      arrivo='2027-01-02', chiesta=('2027-01-05', None), nuova=True,
      ev=[('2027-01-02', '17:44', 'customer', dict(k='inviata', data='2027-01-05', servizio='Taglio')),
          ('2027-01-04', '09:05', 'staff', dict(k='rifiutata'))]),
 dict(id='bit-n', cane='Bit', prop='Ugo Fittizio', tel='333 000 0104', serv='Bagno', esito='confermata', chiusa='2027-01-13',
      arrivo='2027-01-10', chiesta=('2027-01-15', 'morning'), app=('2027-01-19', '16:00'), nuova=True,
      ev=[('2027-01-10', '10:20', 'customer', dict(k='inviata', data='2027-01-15', fascia='morning', servizio='Bagno')),
          ('2027-01-11', '09:00', 'staff', dict(k='proposte', alt=[('2027-01-16', '09:30'), ('2027-01-18', '15:00')])),
          ('2027-01-11', '12:41', 'customer', dict(k='rifiuta_alt', data='2027-01-19', fascia='afternoon')),
          ('2027-01-12', '08:55', 'staff', dict(k='proposte', giro=2, alt=[('2027-01-19', '14:00'), ('2027-01-19', '16:00'), ('2027-01-20', '15:30')])),
          ('2027-01-12', '18:30', 'customer', dict(k='scelta', i=1, alt=('2027-01-19', '16:00'))),
          ('2027-01-13', '09:10', 'staff', dict(k='confermata', app=('2027-01-19', '16:00')))]),
 dict(id='pixel-v', cane='Pixel', prop='Luca Prova', tel='333 000 0102', serv='Taglio', esito='rifiutata', chiusa='2026-12-03',
      arrivo='2026-12-02', chiesta=('2026-12-09', 'afternoon'), foto=True,
      ev=[('2026-12-15', '05:48', 'system', dict(k='foto', stato='rifiutata', righe=['Alternative proposte per ultime: giovedì 10 dicembre alle 15:00 · venerdì 11 dicembre alle 16:30']))],
      prima=[('Arrivata', 'mercoledì 2 dicembre, 18:22'), ('Ultima risposta del salone', 'giovedì 3 dicembre, 09:10'), ('Ultima risposta del cliente', 'giovedì 3 dicembre, 12:47')]),
 dict(id='fiocco-v', cane='Fiocco', prop='Marta Esempio', tel='333 000 0101', serv='Bagno', esito='confermata', chiusa='2026-11-04',
      arrivo='2026-11-03', chiesta=('2026-11-07', 'morning'), app=('2026-11-07', '10:00'), foto=True,
      ev=[('2026-12-15', '05:48', 'system', dict(k='foto', stato='confermata, con appuntamento sabato 7 novembre alle 10:00'))],
      prima=[('Arrivata', 'martedì 3 novembre, 20:05'), ('Ultima risposta del salone', 'mercoledì 4 novembre, 09:31')]),
 dict(id='zeta-v', cane='Zeta', prop='Sara Campione', tel='333 000 0103', serv='Bagno', esito='ritirata', chiusa='2026-09-14',
      arrivo='2026-09-11', chiesta=('2026-09-18', 'morning'), foto=True,
      ev=[('2026-12-15', '05:48', 'system', dict(k='foto', stato='ritirata'))],
      prima=[('Arrivata', 'venerdì 11 settembre, 08:40'), ('Ritirata', 'lunedì 14 settembre, 19:12')]),
]
BY = {r['id']: r for r in R}
ORD = sorted(R, key=lambda r: r['chiusa'], reverse=True)

# ── STILI (solo var(--token); spazi, corpi e pesi in px) ──
F = 'font-family: var(--font-sans)'
SERIF = 'font-family: var(--font-serif)'
EYE = 'margin: 0; font-size: 9.5px; font-weight: 700; letter-spacing: 0.19em; line-height: 1.3; text-transform: uppercase'
BODY = 'margin: 0; font-size: 13px; line-height: 1.45'
META = 'margin: 0; color: var(--color-text-secondary); font-size: 11.5px; line-height: 1.4'
PANEL = 'box-sizing: border-box; border: 1px solid var(--gh-border-60); border-radius: 20px; background: var(--color-surface-main)'
BTN = 'box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 14px; border: 1px solid var(--gh-border-60); border-radius: 14px; background: var(--color-surface-main); color: var(--color-text-primary); font-family: inherit; font-size: 12.5px; font-weight: 650; text-decoration: none; white-space: nowrap'
TAG = {'confermata': ('Confermata', 'var(--color-success-bg)', 'var(--color-text-primary)'),
       'rifiutata': ('Rifiutata', 'var(--color-surface-muted)', 'var(--color-text-primary)'),
       'ritirata': ('Ritirata', 'var(--color-surface-muted)', 'var(--color-text-primary)'),
       'eliminata': ('Scheda eliminata', 'var(--color-surface-muted)', 'var(--color-text-primary)')}
def tag(esito):
    t, bg, fg = TAG[esito]
    return f'<span data-tag style="display: inline-flex; align-items: center; padding: 3px 7px; border-radius: 5px; background: {bg}; color: {fg}; font-size: 10px; font-weight: 700; line-height: 1.3; white-space: nowrap">{t}</span>'
SVG = lambda d, s=18: f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"/></svg>'
CHEV_R, CHEV_L = 'M9 6l6 6-6 6', 'M15 6l-6 6 6 6'
LENTE = 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5'
GIU = 'M6 9l6 6 6-6'

def pagina(file, titolo, w, corpo, fondo='--color-surface-main'):
    h = H.get(file, 900)
    open(f'{ROOT}/{file}', 'w').write(f'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>{titolo}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="ds/groominghub/tokens.css">
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&display=swap">
<style>
body{{margin:0}}
</style>
</helmet>
<div data-radice style="width: {w}px; height: {h}px; box-sizing: border-box; background: var({fondo}); color: var(--color-text-primary); {F}">
{corpo}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
''')

# ── PEZZI ──
def hero(largo):
    pad = '20px 28px 22px' if largo else '14px 18px 16px'
    h1 = 32 if largo else 25
    return f'<header style="display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: {pad}; border-bottom: 1px solid var(--gh-border-60); background: var(--color-surface-main)"><div><p style="{EYE}; color: var(--color-primary-hover)">Grooming Hub</p><h1 style="margin: 4px 0 0; {SERIF}; font-size: {h1}px; font-weight: 400; line-height: 1.08">Richieste</h1><p style="margin: 4px 0 0; color: var(--color-text-secondary); font-size: 12.5px">Le richieste arrivate dall’area dei proprietari.</p></div><a href="#" style="{BTN}">Dashboard</a></header>'

def vista(attiva, da_gestire):
    def b(t, on, extra=''):
        st = f'flex: 1 1 0; min-width: 0; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 11px; font-family: inherit; font-size: 13px; text-decoration: none; ' + (
            'border: 2px solid var(--color-primary-hover); background: var(--gh-tint); color: var(--color-text-primary); font-weight: 700' if on else
            'border: 1px solid transparent; background: transparent; color: var(--color-text-primary); font-weight: 600')
        return f'<a href="#" data-vista aria-current="{"page" if on else "false"}" style="{st}">{t}{extra}</a>'
    num = f'<span data-conta="vista" style="display: inline-flex; min-width: 22px; height: 22px; padding: 0 6px; box-sizing: border-box; align-items: center; justify-content: center; border-radius: 999px; background: var(--color-warning-bg); color: var(--color-warning-text); font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums">{da_gestire}</span>' if da_gestire else ''
    return f'<nav aria-label="Viste delle richieste" style="display: flex; gap: 4px; padding: 3px; border: 1px solid var(--gh-border-60); border-radius: 14px; background: var(--color-surface-main)">{b("Da gestire", attiva == "gestire", num)}{b("Archivio", attiva == "archivio")}</nav>'

def filtri(cerca='', esito='tutte', periodo='Tutto il periodo', largo=False):
    ph = 'Cerca cane o proprietario'
    val = f'value="{cerca}"' if cerca else ''
    campo = f'<label data-cerca style="box-sizing: border-box; display: flex; align-items: center; gap: 9px; min-height: 44px; padding: 0 12px; border: 1px solid var(--gh-border-60); border-radius: 12px; background: var(--color-surface-main); color: var(--color-text-secondary); {"flex: 1 1 320px" if largo else "width: 100%"}"><span style="display: inline-flex">{SVG(LENTE, 16)}</span><input type="search" aria-label="{ph}" placeholder="{ph}" {val} style="min-width: 0; flex: 1; height: 42px; border: 0; outline: 0; background: transparent; color: var(--color-text-primary); font-family: inherit; font-size: 13px"></label>'
    def pill(t, k):
        on = k == esito
        st = 'box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 12px; border-radius: 999px; font-family: inherit; font-size: 12px; white-space: nowrap; ' + (
            'border: 2px solid var(--color-primary-hover); background: var(--gh-tint); color: var(--color-text-primary); font-weight: 700' if on else
            'border: 1px solid var(--gh-border-60); background: var(--color-surface-main); color: var(--color-text-primary); font-weight: 650')
        return f'<button type="button" data-pill aria-pressed="{"true" if on else "false"}" style="{st}">{t}</button>'
    pills = f'<div data-esiti role="group" aria-label="Esito" style="display: flex; flex-wrap: wrap; gap: 6px">{pill("Tutte", "tutte")}{pill("Confermate", "confermata")}{pill("Rifiutate", "rifiutata")}{pill("Ritirate", "ritirata")}</div>'
    acceso = periodo != 'Tutto il periodo'
    sel = f'<label data-periodo style="box-sizing: border-box; position: relative; display: flex; align-items: center; min-height: 44px; {"flex: 0 0 210px" if largo else "width: 100%"}; border-radius: 12px; ' + (
        'border: 2px solid var(--color-primary-hover); background: var(--gh-tint)' if acceso else 'border: 1px solid var(--gh-border-60); background: var(--color-surface-main)') + \
        f'"><span style="padding-left: 12px; color: var(--color-text-secondary); font-size: 12px; font-weight: 650">Periodo</span><select aria-label="Periodo" style="appearance: none; flex: 1; min-width: 0; height: 42px; padding: 0 34px 0 8px; border: 0; background: transparent; color: var(--color-text-primary); font-family: inherit; font-size: 13px; font-weight: {700 if acceso else 600}"><option>{periodo}</option></select><span style="position: absolute; right: 10px; display: inline-flex; pointer-events: none">{SVG(GIU, 16)}</span></label>'
    if largo:
        return f'<div data-filtri style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">{campo}{pills}{sel}</div>'
    return f'<div data-filtri style="display: flex; flex-direction: column; gap: 8px">{campo}{pills}{sel}</div>'

def esito_txt(n, esito='tutte', periodo=None, cerca=None):
    nome = {'tutte': 'richieste chiuse', 'confermata': 'richieste confermate', 'rifiutata': 'richieste rifiutate', 'ritirata': 'richieste ritirate'}[esito]
    if n == 1: nome = {'tutte': 'richiesta chiusa', 'confermata': 'richiesta confermata', 'rifiutata': 'richiesta rifiutata', 'ritirata': 'richiesta ritirata'}[esito]
    q = ''.join([f' per «{cerca}»' if cerca else '', f' · {periodo}' if periodo else ''])
    return f'<p data-conta="risultati" role="status" style="{META}; font-size: 12px"><strong style="color: var(--color-text-primary); font-variant-numeric: tabular-nums">{n}</strong> {nome}{q}, dalla più recente</p>'

def riga(r, scelta=False):
    if r['esito'] == 'eliminata': chiusa = f'eliminata il {ddmm(r["chiusa"])}'
    else: chiusa = f'chiusa il {ddmm(r["chiusa"])}'
    sub = f'{r["prop"]} · {r["serv"]}' if r.get('prop') else f'Proprietario non più disponibile · {r["serv"]}'
    ch = r['chiesta']; ff = {'morning': 'mattina', 'afternoon': 'pomeriggio', 'flexible': 'mattina o pomeriggio', None: None}[ch[1]]
    chiesta = f'Chiesta per {corta(ch[0])}' + (f', {ff}' if ff else '')
    app = f'<p style="{META}; color: var(--color-text-primary); font-weight: 650">Appuntamento {corta(r["app"][0])} alle {r["app"][1]}</p>' if r['esito'] == 'confermata' else ''
    foto = f'<span style="{META}">· storia dal 15/12</span>' if r.get('foto') else ''
    bordo = 'border: 2px solid var(--color-primary-hover); background: var(--gh-tint); padding: 11px 11px 11px 13px' if scelta else 'border: 1px solid var(--gh-border-60); background: var(--color-surface-main); padding: 12px 12px 12px 14px'
    return f'''<a href="#" data-riga="{r["id"]}" aria-current="{"true" if scelta else "false"}" style="box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 44px; border-radius: 16px; {bordo}; color: inherit; text-decoration: none">
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">
<span style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px">{tag(r["esito"])}<span style="{META}; font-variant-numeric: tabular-nums">{chiusa}</span>{foto}</span>
<span style="{SERIF}; font-size: 17px; font-weight: 500; line-height: 1.2">{r["cane"]}</span>
<span style="{BODY}">{sub}</span>
<span style="{META}; font-variant-numeric: tabular-nums">{chiesta}</span>{app}
</span>
<span style="display: inline-flex; color: var(--color-text-secondary)">{SVG(CHEV_R)}</span></a>'''

def lista(rr, scelta=None):
    return '<div data-lista style="display: flex; flex-direction: column; gap: 8px">' + ''.join(riga(r, r['id'] == scelta) for r in rr) + '</div>'

def evento(e, ultimo):
    data, ora, chi, ev = e
    t, sotto = frase(ev)
    pallino = {'customer': 'var(--color-secondary)', 'staff': 'var(--color-primary-hover)', 'system': 'var(--color-surface-main)'}[chi]
    bordo = '2px solid var(--color-text-secondary)' if chi == 'system' else f'2px solid {pallino}'
    linea = '' if ultimo else '<span aria-hidden="true" style="position: absolute; left: 5px; top: 18px; bottom: -6px; width: 2px; background: var(--gh-border-60)"></span>'
    subs = ''.join(f'<li style="{BODY}; font-variant-numeric: tabular-nums">{s}</li>' for s in sotto)
    subs = f'<ul style="margin: 4px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 2px">{subs}</ul>' if subs else ''
    return f'''<li data-evento style="position: relative; display: grid; grid-template-columns: 12px minmax(0, 1fr); column-gap: 12px; padding-bottom: 14px">
<span aria-hidden="true" style="position: relative; z-index: 1; margin-top: 4px; width: 12px; height: 12px; box-sizing: border-box; border-radius: 999px; background: {pallino}; border: {bordo}"></span>{linea}
<div style="min-width: 0">
<p style="{META}; font-variant-numeric: tabular-nums"><span style="font-weight: 700; color: var(--color-text-primary)">{CHI[chi]}</span> · {gm(data)} · {ora}</p>
<p style="{BODY}; margin-top: 2px">{t}</p>{subs}
</div></li>'''

def storia(r, largo=False, indietro=True):
    ch = r['chiesta']
    info = [('Indicazione', r['serv']), ('Chiesta per', quando(ch[0], ch[1]))]
    if r['esito'] == 'confermata': info.append(('Appuntamento', slot(r['app'])))
    tiles = ''.join(f'<div style="min-width: 0; padding-left: 10px; border-left: 2px solid var(--gh-border-60)"><p style="{EYE}">{a}</p><p style="margin: 5px 0 0; font-size: 12.5px; font-weight: 650; line-height: 1.4">{b}</p></div>' for a, b in info)
    chi = f'{r["prop"]} · {r["tel"]}' if r.get('prop') else 'Il proprietario non è più disponibile: la scheda del cane è stata eliminata.'
    back = f'<a href="#" style="{BTN}; align-self: flex-start; padding: 0 12px 0 8px"><span style="display: inline-flex">{SVG(CHEV_L)}</span>Archivio</a>' if indietro else ''
    chiusa = (f'eliminata il {ddmm(r["chiusa"])}' if r['esito'] == 'eliminata' else f'chiusa il {ddmm(r["chiusa"])}/{D(r["chiusa"]).year}')
    prima = ''
    if r.get('prima'):
        dd = ''.join(f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; border-top: 1px solid var(--gh-border-35)"><dt style="{META}">{a}</dt><dd style="margin: 0; font-size: 12.5px; font-weight: 650; text-align: right; font-variant-numeric: tabular-nums">{b}</dd></div>' for a, b in r['prima'])
        prima = f'<section data-prima style="padding: 12px 14px; border: 1px dashed var(--color-border); border-radius: 14px; background: var(--color-surface-soft)"><p style="{EYE}">Prima del registro</p><p style="{BODY}; margin-top: 6px">Il registro delle richieste è attivo dal 15 dicembre 2026. Di questa richiesta conosciamo solo queste date, non i passaggi in mezzo.</p><dl style="margin: 8px 0 0">{dd}</dl></section>'
    evs = ''.join(evento(e, i == len(r['ev']) - 1) for i, e in enumerate(r['ev']))
    apri = f'<a href="#" style="{BTN}; width: 100%">Apri la scheda di {r["cane"]}</a>' if not r.get('eliminato') else f'<p style="{META}">La scheda di {r["cane"]} non esiste più: da qui non si apre.</p>'
    return f'''<article data-storia style="display: flex; flex-direction: column; gap: 14px">
{back}
<header style="display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px">{tag(r["esito"])}<span style="{META}; font-variant-numeric: tabular-nums">{chiusa}</span></div>
<h2 style="margin: 0; {SERIF}; font-size: {26 if largo else 24}px; font-weight: 400; line-height: 1.1">{r["cane"]}</h2>
<p style="{BODY}">{chi}</p>
</header>
<div style="display: grid; grid-template-columns: repeat({3 if largo else 2}, minmax(0, 1fr)); gap: 10px">{tiles}</div>
{prima}
<section><p style="{EYE}; margin-bottom: 10px">Storia</p><ol data-cronologia style="margin: 0; padding: 0; list-style: none">{evs}</ol></section>
{apri}
</article>'''

SHELL = 'box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; padding: 13px 13px 24px'

# ── 1 · Da gestire, con la vista Archivio accanto (375) ──
stat = lambda: f'<div data-stat style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); {PANEL}; border-radius: 16px; overflow: hidden">' + ''.join(
    f'<div data-cella style="min-width: 0; padding: 10px 10px 11px{"; border-left: 1px solid var(--gh-border-35)" if i else ""}"><p data-etichetta style="{EYE}; letter-spacing: 0.12em; white-space: nowrap">{a}</p><p data-conta="{a}" style="margin: 3px 0 0; {SERIF}; font-size: 30px; font-weight: 400; line-height: 1; font-variant-numeric: tabular-nums">{b}</p></div>'
    for i, (a, b) in enumerate([('Da gestire', 2), ('Da prenotare', 1), ('In attesa', 1)])) + '</div>'
def aperta(cane, prop, tag_t, tono, data, serv):
    bg, fg = {'w': ('var(--color-warning-bg)', 'var(--color-warning-text)'), 's': ('var(--color-success-bg)', 'var(--color-success-text)')}[tono]
    return f'<section style="{PANEL}; padding: 14px"><div style="display: flex; align-items: center; gap: 6px"><span style="padding: 3px 7px; border-radius: 5px; background: {bg}; color: {fg}; font-size: 10px; font-weight: 700">{tag_t}</span></div><h2 style="margin: 6px 0 0; {SERIF}; font-size: 18px; font-weight: 500">{cane}</h2><p style="{BODY}">{prop}</p><p style="{META}; margin-top: 6px">{data} · {serv}</p><p style="{META}; margin-top: 8px; font-style: italic">Scheda della richiesta aperta: com’è oggi, non cambia.</p></section>'
main = f'''{hero(False)}<div style="{SHELL}">
{vista("gestire", 2)}
{stat()}
{aperta("Nuvola", "Anna Modello", "Da rispondere", "w", "Chiesta per venerdì 22 gennaio, mattina", "Bagno")}
{aperta("Bit", "Ugo Fittizio", "Da prenotare", "s", "Ha scelto lunedì 25 gennaio alle 10:00", "Taglio")}
<p style="{META}">Le ritirate degli ultimi 5 giorni restano qui sotto, come oggi.</p>
</div>'''
pagina('Main.dc.html', 'Richieste: la vista Da gestire', 375, main)

# ── 2 · Archivio (375) ──
arch = f'''{hero(False)}<div style="{SHELL}">
{vista("archivio", 2)}
{filtri()}
{esito_txt(len(ORD))}
{lista(ORD[:6])}
<a href="#" style="{BTN}; width: 100%">Mostra le altre 2</a>
</div>'''
pagina('Archivio.dc.html', 'Archivio delle richieste', 375, arch)

# ── 3 · Storia di una richiesta nuova (375) ──
pagina('Storia-nuova.dc.html', 'Storia di una richiesta: un giro di alternative', 375, f'<div style="{SHELL}; padding-top: 16px">{storia(BY["pixel-n"])}</div>')
# ── 4 · Storia di una richiesta vecchia (375) ──
pagina('Storia-vecchia.dc.html', 'Storia di una richiesta: solo la fotografia', 375, f'<div style="{SHELL}; padding-top: 16px">{storia(BY["pixel-v"])}</div>')

# ── 5 · Le frasi, tutte (375) ──
CAT = [('customer', dict(k='inviata', data='2027-01-15', fascia='morning', servizio='Bagno', nota=True)),
       ('customer', dict(k='inviata', data='2027-01-05', servizio='Taglio')),
       ('staff', dict(k='proposte', alt=[('2027-01-16', '09:30'), ('2027-01-18', '15:00')])),
       ('staff', dict(k='proposte', giro=2, alt=[('2027-01-19', '14:00'), ('2027-01-19', '16:00'), ('2027-01-20', '15:30')])),
       ('customer', dict(k='scelta', i=1, alt=('2027-01-19', '16:00'))),
       ('customer', dict(k='rifiuta_alt', data='2027-01-19', fascia='afternoon')),
       ('customer', dict(k='rifiuta_alt')),
       ('staff', dict(k='confermata', app=('2027-01-19', '16:00'))),
       ('staff', dict(k='rifiutata')),
       ('customer', dict(k='ritirata')),
       ('staff', dict(k='eliminata', cane='Lampo')),
       ('system', dict(k='eliminata', cane='Lampo')),
       ('system', dict(k='foto', stato='confermata, con appuntamento sabato 7 novembre alle 10:00')),
       ('staff', dict(k='altro'))]
frasi = ''.join(evento(('2027-01-12', '09:00', c, e), i == len(CAT) - 1) for i, (c, e) in enumerate(CAT))
pagina('Frasi.dc.html', 'Le frasi della cronologia, una per gesto', 375, f'<div style="{SHELL}; padding-top: 16px"><p style="{EYE}">Le frasi, una per gesto</p><p style="{META}">Esempi con dati inventati; ora e giorno sono di prova.</p><ol data-cronologia style="margin: 6px 0 0; padding: 0; list-style: none">{frasi}</ol></div>')

# ── 6 · La matrice degli stati (375) ──
def sez(n, tit, sub, dentro):
    return f'<section data-stato="{n}" style="display: flex; flex-direction: column; gap: 10px; padding: 18px 13px; border-top: 1px solid var(--color-border)"><p style="{EYE}">{n} · {tit}</p><p style="{META}; color: var(--color-text-primary); font-size: 12px">{sub}</p>{dentro}</section>'
vuoto = lambda tit, corpo, azione='': f'<div data-vuoto style="{PANEL}; padding: 22px 18px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px"><p style="margin: 0; {SERIF}; font-size: 17px; font-weight: 500">{tit}</p><p style="{BODY}; color: var(--color-text-secondary)">{corpo}</p>{azione}</div>'
rit = [r for r in ORD if r['esito'] == 'ritirata']
dic = [r for r in ORD if r['arrivo'].startswith('2026-12')]
STATI = [
 ('Nessuna richiesta chiusa', 'Il salone appena entrato, o l’archivio di un salone nuovo.', filtri() + vuoto('Ancora nessuna richiesta chiusa', 'Quando il salone conferma o rifiuta una richiesta, o il cliente la ritira, la ritrovi qui con la sua storia.')),
 ('Alcune', 'Senza filtri, dalla più recente. Vedi anche la tavola Archivio.', filtri() + esito_txt(len(ORD)) + lista(ORD[:2]) + f'<a href="#" style="{BTN}; width: 100%">Mostra le altre {len(ORD) - 2}</a>'),
 ('Ricerca senza risultati', 'Cerca «Fiocco», periodo novembre 2026.', filtri('Fiocco', 'tutte', 'novembre 2026') + vuoto('Nessuna richiesta per «Fiocco» a novembre 2026', 'Il filtro sul periodo guarda il giorno in cui la richiesta è arrivata.', f'<a href="#" style="{BTN}; margin-top: 8px">Togli i filtri</a>')),
 ('Filtro per esito', 'Solo le ritirate.', filtri('', 'ritirata') + esito_txt(len(rit), 'ritirata') + lista(rit)),
 ('Filtro per periodo', 'Arrivate a dicembre 2026.', filtri('', 'tutte', 'dicembre 2026') + esito_txt(len(dic), 'tutte', 'dicembre 2026') + lista(dic)),
 ('Richiesta con la sola fotografia', 'Le 11 richieste di prima del registro: «storia dal 15/12». La loro storia è nella tavola Storia-vecchia.', lista([BY['fiocco-v']])),
 ('Il cane è stato eliminato', 'La richiesta non esiste più: resta il registro, con il nome del cane e nient’altro del proprietario.', lista([BY['lampo-n']]) + storia(BY['lampo-n'], indietro=False)),
]
pagina('Stati.dc.html', 'L’archivio: i sette stati', 375, '<div style="padding-bottom: 12px">' + ''.join(sez(i + 1, a, b, c) for i, (a, b, c) in enumerate(STATI)) + '</div>')

# ── 7 · Dalla scheda del cane (375) ──
CANE_CHIP = f'<div data-cane style="display: flex; align-items: center; gap: 8px; padding: 4px 4px 4px 14px; border: 2px solid var(--color-primary-hover); border-radius: 14px; background: var(--gh-tint)"><span style="flex: 1; min-width: 0; {BODY}"><span style="color: var(--color-text-secondary)">Solo </span><strong>Pixel</strong> · Luca Prova</span><button type="button" style="{BTN}; border-color: transparent; background: transparent">Togli</button></div>'
def link(t, s, ic=True):
    tag_ = 'a href="#"' if ic else 'div'; chiudi = 'a' if ic else 'div'
    chev = f'<span style="display: inline-flex; color: var(--color-text-secondary)">{SVG(CHEV_R)}</span>' if ic else ''
    return f'<li><{tag_} style="box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 8px 12px; border-radius: 14px; color: inherit; text-decoration: none"><span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><strong style="{BODY}; font-weight: 650">{t}</strong><span style="{META}; font-variant-numeric: tabular-nums">{s}</span></span>{chev}</{chiudi}></li>'
scheda = f'''<header style="padding: 14px 18px 16px; border-bottom: 1px solid var(--gh-border-60)"><p style="{EYE}; color: var(--color-primary-hover)">Grooming Hub</p><h1 style="margin: 4px 0 0; {SERIF}; font-size: 25px; font-weight: 400; line-height: 1.08">Scheda cliente</h1><p style="margin: 4px 0 0; color: var(--color-text-secondary); font-size: 12.5px">Pixel · Luca Prova · Meticcio</p></header>
<div style="{SHELL}">
<p style="{META}; font-style: italic">La scheda resta com’è: cambia solo il riquadro «Prossimo appuntamento».</p>
<section style="{PANEL}; overflow: hidden"><div style="padding: 12px 16px; border-bottom: 1px solid var(--gh-border-35)"><p style="{EYE}; color: var(--color-primary-hover)">Agenda</p><h2 style="margin: 3px 0 0; {SERIF}; font-size: 16px; font-weight: 500">Prossimo appuntamento</h2></div>
<ul style="margin: 0; padding: 6px; list-style: none">{link("Nessun appuntamento in agenda", "Il pulsante «Appuntamento» resta qui, come oggi", False)}</ul>
<div style="border-top: 1px solid var(--gh-border-35); padding: 6px"><ul style="margin: 0; padding: 0; list-style: none">{link("Storico delle richieste", "2 richieste chiuse · l’ultima confermata il 18/12")}</ul></div>
</section>
<p style="{META}">Il tocco apre l’Archivio già filtrato su questo cane: per scheda, non per nome. Due cani con lo stesso nome non si mescolano.</p>
<div style="{PANEL}; padding: 13px">{CANE_CHIP}<div style="margin-top: 8px">{filtri()}</div><div style="margin-top: 10px"><p data-conta="risultati" role="status" style="{META}; font-size: 12px"><strong style="color: var(--color-text-primary); font-variant-numeric: tabular-nums">2</strong> richieste chiuse di Pixel, dalla più recente</p></div><div style="margin-top: 8px">{lista([BY["pixel-n"], BY["pixel-v"]])}</div></div>
</div>'''
pagina('Scheda-cane.dc.html', 'Dalla scheda del cane al suo storico', 375, scheda)

# ── 8 · Schermo largo, 1365 ──
desk = f'''{hero(True)}<div style="box-sizing: border-box; width: 1180px; margin: 0 auto; padding: 20px; display: flex; flex-direction: column; gap: 14px">
<div style="width: 360px">{vista("archivio", 2)}</div>
{filtri(largo=True)}
{esito_txt(len(ORD))}
<div style="display: grid; grid-template-columns: minmax(0, 1fr) 480px; gap: 20px; align-items: start">
<div>{lista(ORD, scelta="pixel-n")}</div>
<aside aria-label="Storia della richiesta" style="{PANEL}; padding: 20px 22px">{storia(BY["pixel-n"], largo=True, indietro=False)}</aside>
</div></div>'''
pagina('Largo.dc.html', 'Archivio e storia su schermo largo', 1365, desk)

# ── canvas.json ──
ora = dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
ordine = ['Main.dc.html', 'Archivio.dc.html', 'Storia-nuova.dc.html', 'Storia-vecchia.dc.html', 'Frasi.dc.html', 'Stati.dc.html', 'Scheda-cane.dc.html', 'Largo.dc.html']
tit = ['Richieste · vista Da gestire', 'Archivio · alcune richieste', 'Storia · richiesta nuova, un giro di alternative', 'Storia · richiesta vecchia, solo la fotografia', 'Le frasi della cronologia', 'Archivio · i sette stati', 'Dalla scheda del cane', 'Schermo largo · 1365']
boards, x = {}, 0
for f, t in zip(ordine[:7], tit[:7]):
    boards[f] = {'x': x, 'y': 0, 'w': 375, 'h': H.get(f, 900), 'title': t}; x += 375 + 80
y2 = max(b['h'] for b in boards.values()) + 120
boards['Largo.dc.html'] = {'x': 0, 'y': y2, 'w': 1365, 'h': H.get('Largo.dc.html', 900), 'title': tit[7]}
canvas = {'v': 3, 'createdOnFiles': {'v': 1, 'at': ora}, 'title': 'CD-14 · L’archivio delle richieste', 'launch': {'view': 'canvas'}, 'pages': [], 'boards': boards, 'order': ordine,
 'notes': {'titolo': {'x': 0, 'y': -300, 'text': 'CD-14 · L’archivio delle richieste', 'kind': 'title1', 'maxW': x - 80},
           'sintesi': {'x': -440, 'y': 0, 'w': 360, 'text': 'Una pagina, due viste: «Da gestire» resta la prima e porta l’unico numero. «Archivio» ha solo il conteggio dei suoi risultati.\n\nIn vista: la ricerca (cane o proprietario) e l’esito. Il periodo è un menu, sotto.\n\nLa storia legge il registro di GH-119: una riga per gesto, «cliente», «salone» o «sistema», mai una persona. Le richieste di prima del 15/12 dicono onestamente dove comincia il registro.\n\nScena inventata, oggi = mercoledì 20 gennaio 2027. Frasi, conteggi, misure e cosa non torna: CD-14-handoff.md.'}},
 'designSystems': [{'title': 'Grooming Hub', 'namespace': 'groominghub', 'artifact': 'https://claude.ai/artifact/Q1XXHLBwnSL6Yn1SJGfBuV', 'version': '1794376076-d217', 'copiedAt': ora}]}
json.dump(canvas, open(f'{ROOT}/canvas.json', 'w'), ensure_ascii=False, indent=1)
print('ok')
