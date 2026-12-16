# GH-121 — WhatsApp con Sierra Chat sul computer dello staff

**Canone operativo 1.3 adottato e letto integralmente** · `/Users/luigimaisto/Desktop/_metodo/CANONE.md` · MD5 `be5f2d64efa553ec5d34a194c71418b6` · controlli del 16/12/2026 alle 19:14:14 e 19:22:12 CET.

## Esito

**Implementato e provato localmente.** Nella Dashboard clienti, fra Accessi rapidi e Archivio clienti, lo staff trova «Su questo computer apri WhatsApp con Sierra Chat» e «Solo se su questo computer è installata Sierra Chat.». All’inizio è spento. App cliente, tessera e portale conservano wa.me. Nessuna pubblicazione. Il collaudo con Chrome 116 e account collegato resta a Luigi sull’iMac.

## Base

Tutte le ore sono del 16/12/2026 CET. Root `/Users/luigimaisto/Desktop/grooming-hub-web`, repository `/Users/luigimaisto/Desktop/grooming-hub-web/webapp`. Alle 19:14:14 `md5 -q` su `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/docs/incarichi/GH-121-whatsapp-con-sierra-chat.md` ha dato `4466e0b7663224c03f81ebebb5ca22cd`, uguale alla richiesta. Alle 19:14:27–34 `git --no-optional-locks log -1`, `rev-parse HEAD`, `status -sb` hanno confermato main, 25a5e4840e43ab3bcb2d1c6c87875d0a7deb538a. Dieci voci non tracciate preesistenti, incluse le schede SC-01 e GH-121 e il registro SC-01, tutte escluse dal commit. Diario consultato, ultima voce GH-120 del 15/12.

MD5 verificati sui percorsi relativi a `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/` alle 19:14:34, nella copia `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/stage/` alle 19:15:41 e nuovamente nel repository alle 19:22:12. Stessi tre risultati, uguali al mandato.

| Percorso | MD5 di base e finale |
|---|---|
| src/apps/staff/lib/whatsapp.js | f12f7e7aad52185d494301988e76ac85 |
| src/apps/staff/components/StaffRequestAlerts.jsx | ab194581341c583e080a45c9bcc4582b |
| src/apps/staff/StaffApp.jsx | a0fec9a6f5cac548e27d116e9f6245d3 |

**Accessi.** Nessuna lettura demo, nessuna scrittura o fixture su database demo, nessun accesso al prodotto. Nessuna migrazione. Solo dati sintetici e pagine su 127.0.0.1. Nessuna credenziale, richiesta del salone o invio WhatsApp. Le prove sono controlli tecnici di chi implementa. La verifica indipendente sul dispositivo resta distinta.

## Prova mirata prima della pagina

**Scoperta.** Alle 19:15:41 ho iniziato la preparazione. Alle 19:16:23 Chrome ha caricato la sonda locale, conclusa alle 19:16:30 prima di modificare la pagina. Durata con `date +%s`, 1797444990 − 1797444941 = 49 secondi. Attesa da GH-121 fissata prima del gesto, tre percorsi sempre su wa.me. Piano di pulizia limitato alla sola chiave sintetica su origine vuota.

Da `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/stage`, `python3 -P ../prepare.py` estrae le espressioni effettive di `src/apps/customer/pages/Home.jsx`, `src/apps/staff/pages/PublicPetCard.jsx` e `src/apps/staff/pages/CustomerPortal.jsx`. `node_modules/.bin/esbuild ../probe.js --bundle --outfile=../site/probe.js` risolve i costruttori della base. Con `python3 -P ../server.py` e Computer Use su Chrome, `http://127.0.0.1:56444/` ha mostrato «Interruttore locale = true», sonda staff `sierrachat://send?phone=390000000000&text=Ciao%2C+ti+scriviamo+per+Test.` e PASS 3/3 per i clienti. Gli URL cliente sono i primi tre della tabella relativa in basso. Si trattava di un adattatore temporaneo, poi verificato con i componenti definitivi. Nessun caricamento del gestionale autenticato.

## Intervento

- **Scoperta.** Il controllo audio in StaffKit scompare quando pendingCount è zero. Ho scelto la Dashboard riservata all’operatore, accessibile anche a richieste esaurite. Un unico interruttore con etichetta, descrizione e focus da tastiera. Nessuna modifica al suono. La scelta vale per origine, browser e profilo, senza legame con l’account. Una seconda installazione o un altro telefono parte spento.
- **Scoperta.** Il file whatsapp.js serve anche i clienti. Ho tenuto tutte le sue funzioni invariate e limitato la conversione ai punti finali di apertura dello staff. I costruttori normalizzano già il numero e codificano il testo con URLSearchParams. Per Sierra Chat riuso le cifre, conservo il testo codificato e trasformo gli spazi da + a %20. Un più letterale resta %2B. Le bozze salvate conservano il collegamento web originale. Il cambio di preferenza si applica anche a una bozza già pronta.
- La chiave `gh:staff-sierra-chat-enabled` è attiva solo se vale `true`. Lettura impossibile o chiave assente danno spento. In caso di errore di scrittura viene mostrato un avviso. Gli eventi storage e pageshow aggiornano le pagine. Il controllo al clic copre il tempo che intercorre prima della notifica da un’altra scheda.
- Spento, comportamento preesistente con `target="_blank"` o `window.open(url, '_blank', 'noopener,noreferrer')`. Acceso, `target="_self"` oppure `window.location.assign` sul solo schema Sierra Chat. Nessun tentativo di rilevare l’installazione. La validazione finale della 0.6 scarta i numeri fuori da 8–15 cifre e i testi oltre 4000 punti di codice. Il gestionale non taglia o riscrive il messaggio.

## Controprove

### Pulsanti staff

**Scoperta.** Otto punti di apertura, tredici casi di messaggio. Rilevati con `rg -n 'StaffWhatsAppLink webUrl=|openStaffWhatsApp[(]'` su `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/src/apps/staff/pages` alle 19:22:12. ClientDetail 407 e 860, DailyAppointments 175 e 324, Calendar 929 e 987, Contacts 147, CustomerRequests 440. Le varianti confluiscono negli stessi pulsanti di consegna delle bozze. In Dashboard l’unico montaggio è alla riga 436.

I valori che seguono provengono dai cinque campioni Chrome delle 19:21:17–30, `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/final.jsonl`, MD5 `17cfa7324b16db2c57387c2458686e0a`. Numero fittizio `00 39 000 000 0000`, nome Test, appuntamento 15/01/2027 ore 11 italiane, durata 60 minuti. Nessun dato del salone. Stesso input a sinistra e a destra. La colonna spenta è stata confrontata carattere per carattere con i costruttori estratti con `git --no-optional-locks show 25a5e48:<percorso>`. Tutte le righe sono state esercitate sul componente di link e sulla funzione di apertura con destinazione intercettata, senza operazioni di salvataggio.

| Pagina e gesto | Spento, identico alla base | Acceso |
|---|---|---|
| ClientDetail · contatto | `https://wa.me/390000000000?text=Ciao%2C+ti+scriviamo+per+Test.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20ti%20scriviamo%20per%20Test.` |
| ClientDetail · invito | `https://wa.me/390000000000?text=Ciao%21+Siamo+Salone+prova.+Qui+trovi+l%27area+dedicata+a+Test%3A+tutti+i+tuoi+pet%2C+lo+storico+completo+delle+visite%2C+il+prossimo+appuntamento+e+le+richieste.+Il+collegamento+vale+3+giorni.+Il+link+%C3%A8+personale%3A+non+inoltrarlo.+https%3A%2F%2Fexample.invalid%2Finvito%3Fx%3D1%26y%3D2` | `sierrachat://send?phone=390000000000&text=Ciao%21%20Siamo%20Salone%20prova.%20Qui%20trovi%20l%27area%20dedicata%20a%20Test%3A%20tutti%20i%20tuoi%20pet%2C%20lo%20storico%20completo%20delle%20visite%2C%20il%20prossimo%20appuntamento%20e%20le%20richieste.%20Il%20collegamento%20vale%203%20giorni.%20Il%20link%20%C3%A8%20personale%3A%20non%20inoltrarlo.%20https%3A%2F%2Fexample.invalid%2Finvito%3Fx%3D1%26y%3D2` |
| DailyAppointments · WhatsApp | `https://wa.me/390000000000?text=Ciao%2C+ti+aspettiamo+venerd%C3%AC+15+gennaio+2027+alle+11%3A00+con+Test.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20ti%20aspettiamo%20venerd%C3%AC%2015%20gennaio%202027%20alle%2011%3A00%20con%20Test.` |
| DailyAppointments · conferma | `https://wa.me/390000000000?text=Ciao%2C+abbiamo+confermato+l%27appuntamento+per+Test%3A+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00.+A+presto%21` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20abbiamo%20confermato%20l%27appuntamento%20per%20Test%3A%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00.%20A%20presto%21` |
| DailyAppointments · rifiuto | `https://wa.me/390000000000?text=Ciao%2C+purtroppo+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00+siamo+pieni.+Per+Test+scegli+un%27altra+fascia+nella+tua+area+e+riproviamo.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20purtroppo%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00%20siamo%20pieni.%20Per%20Test%20scegli%20un%27altra%20fascia%20nella%20tua%20area%20e%20riproviamo.` |
| Calendar · promemoria | `https://wa.me/390000000000?text=Ciao%2C+ti+aspettiamo+venerd%C3%AC+15+gennaio+2027+alle+11%3A00+con+Test.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20ti%20aspettiamo%20venerd%C3%AC%2015%20gennaio%202027%20alle%2011%3A00%20con%20Test.` |
| Calendar · conferma modificata | `https://wa.me/390000000000?text=Caff%C3%A8+%26+t%C3%A8%0A%F0%9F%90%BE+%2B+20%25` | `sierrachat://send?phone=390000000000&text=Caff%C3%A8%20%26%20t%C3%A8%0A%F0%9F%90%BE%20%2B%2020%25` |
| Calendar · rifiuto | `https://wa.me/390000000000?text=Ciao%2C+purtroppo+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00+siamo+pieni.+Per+Test+scegli+un%27altra+fascia+nella+tua+area+e+riproviamo.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20purtroppo%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00%20siamo%20pieni.%20Per%20Test%20scegli%20un%27altra%20fascia%20nella%20tua%20area%20e%20riproviamo.` |
| Contacts · contatto | `https://wa.me/390000000000?text=Ciao%2C+ti+scriviamo+per+Test.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20ti%20scriviamo%20per%20Test.` |
| CustomerRequests · conferma semplice | `https://wa.me/390000000000?text=Ciao%2C+abbiamo+confermato+l%27appuntamento+per+Test%3A+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00.+A+presto%21` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20abbiamo%20confermato%20l%27appuntamento%20per%20Test%3A%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00.%20A%20presto%21` |
| CustomerRequests · conferma strutturata | `https://wa.me/390000000000?text=Ciao%2C+abbiamo+confermato+l%27appuntamento+per+Test%3A+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00.+A+presto%21` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20abbiamo%20confermato%20l%27appuntamento%20per%20Test%3A%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00.%20A%20presto%21` |
| CustomerRequests · rifiuto | `https://wa.me/390000000000?text=Ciao%2C+purtroppo+venerd%C3%AC+15+gennaio+2027+dalle+11%3A00+alle+12%3A00+siamo+pieni.+Per+Test+scegli+un%27altra+fascia+nella+tua+area+e+riproviamo.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20purtroppo%20venerd%C3%AC%2015%20gennaio%202027%20dalle%2011%3A00%20alle%2012%3A00%20siamo%20pieni.%20Per%20Test%20scegli%20un%27altra%20fascia%20nella%20tua%20area%20e%20riproviamo.` |
| CustomerRequests · alternative | `https://wa.me/390000000000?text=Ciao%2C+purtroppo+venerd%C3%AC+15+gennaio+2027+siamo+pieni.+Per+Test+avremmo+sabato+16+gennaio+2027+alle+10%3A00.+Scegli+nella+tua+area+l%27orario+che+preferisci%3A+poi+ti+confermiamo+l%27appuntamento.` | `sierrachat://send?phone=390000000000&text=Ciao%2C%20purtroppo%20venerd%C3%AC%2015%20gennaio%202027%20siamo%20pieni.%20Per%20Test%20avremmo%20sabato%2016%20gennaio%202027%20alle%2010%3A00.%20Scegli%20nella%20tua%20area%20l%27orario%20che%20preferisci%3A%20poi%20ti%20confermiamo%20l%27appuntamento.` |

### Percorsi cliente

**Scoperta.** I sette casi conservano questi URL con chiave assente, accesa e dopo il ripristino. Controllo dei chiamanti con `rg -n 'wa[.]me|buildWhatsAppUrl|WhatsAppUrl|sierrachat:' src` dalla root applicativa. I riferimenti allo schema e alla preferenza sono confinati nel nuovo modulo staff. Nessuna modifica ai chiamanti pubblici.

| Percorso o funzione esercitata | URL con interruttore acceso |
|---|---|
| App cliente · Home | `https://wa.me/390000000000?text=Ciao%21+Vorrei+aggiungere+il+mio+pet+alla+scheda+del+salone.` |
| Tessera pubblica · contatto | `https://wa.me/390000000000?text=Ciao%2C+ti+scriviamo+per+Test.` |
| Portale · contatto | `https://wa.me/390000000000?text=Ciao%2C+ti+scriviamo+per+Test.` |
| Richiesta appuntamento cliente | `https://wa.me/390000000000?text=Ciao%2C+abbiamo+appena+inviato+una+richiesta+per+Test.+Note%3A+Caff%C3%A8+%26+t%C3%A8%0A%F0%9F%90%BE+%2B+20%25.` |
| Portale · boutique | `https://wa.me/390000000000?text=Ciao%2C+per+Test+vorremmo+mettere+da+parte+questi+prodotti%3A+2x+Test.` |
| Contatto pubblico senza pet | `https://wa.me/390000000000?text=Ciao%2C+vorremmo+chiedervi+un%E2%80%99informazione.` |
| Costruttore condiviso con caratteri speciali | `https://wa.me/390000000000?text=Caff%C3%A8+%26+t%C3%A8%0A%F0%9F%90%BE+%2B+20%25` |

### Codifica, preferenza e browser

- **Scoperta.** `TZ=Europe/Rome node "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/check-final.mjs"`, ore 19:21:47 e 19:22:12. PASS su 5 campioni, 13 casi staff e 7 cliente. Il confronto usa `destination` di `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti/SierraLinks.sys.mjs`, MD5 `bc9bc48d95a464e67c33325212b811a6` alle 19:21:47. Ogni indirizzo acceso ha restituito la destinazione WhatsApp con stesso numero e stesso messaggio. Input `Caffè & tè` + LF + `🐾 + 20%`, testo dopo decodifica `Caffè & tè` + LF + `🐾 + 20%`, uguaglianza stretta. Provati anche 4000 emoji accettate, 4001 lettere e tre cifre rifiutate da SC-01, tre formati del numero, nessun numero e storage inaccessibile.
- **Scoperta.** `plutil -extract CFBundleShortVersionString raw "/Applications/Google Chrome.app/Contents/Info.plist"` alle 19:14:34, versione 159.0.8154.59. Su `http://127.0.0.1:56444/final.html` il componente ha mostrato spento e zero chiavi, acceso e una chiave, poi ancora acceso dopo ricarica. Eliminata la sola chiave presente di questo sito di prova, spento subito e dopo ricarica, zero chiavi. Nessuna cancellazione generale dei dati del browser.
- **Scoperta.** Prova comparativa su `http://127.0.0.1:56444/qa.html` in Chrome fra le 19:18 e le 19:19. Con `sierrachat://send?phone=390000000000&text=prova` il controllo target blank ha portato le schede da 1 a 2 e window.open da 2 a 3. Due voci aggiuntive senza titolo né URL, ancora elencate alle 19:21. Il controllo del link nella scheda corrente è rimasto a 3, quello dell’azione diretta nella seconda pagina di test è rimasto a 4. La pagina locale è rimasta disponibile. Il collegamento di controllo si è interrotto per un momento durante il passaggio al protocollo esterno, poi ho riletto le schede e il focus. Nessun consenso esterno accettato. La prova misura le schede aperte, non l’esito dopo il consenso o su Chrome 116. Le pagine locali sono state chiuse. Le due schede senza URL non erano acquisibili con Computer Use e potrebbero restare visibili. Server temporanei arrestati.

## Build, file e perimetro

Alle 19:22:03–05, da `/Users/luigimaisto/Desktop/grooming-hub-web/webapp`:

```sh
VITE_SUPABASE_URL=http://127.0.0.1:1 VITE_SUPABASE_ANON_KEY=GH121-test npm run build -- --outDir "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/dist-final"
diff -qr "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/dist-stage-final" "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/dist-final"
git --no-optional-locks diff --cached --check
git --no-optional-locks diff --cached --stat
```

**Scoperta.** Build verde, 188 moduli, Vite 5.4.21, 1,17 secondi. Solo avvisi per caniuse-lite datato e chunk oltre 500 kB. Confronto di tutte le risorse con la build della copia delle 19:21:47–49 senza differenze. MD5 di `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/dist-final/assets/index-9kcaBV9v.js` = `7d7dd1c051147e97891c9b258b4f8064`. Output isolato con estremi di rete fittizi, destinato alla sola prova. Il dist esistente rimane intatto.

Confronto di tutti i file sotto src con `python3 -P "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/copy.py" pre` e `post`, via hashlib.md5, ore 19:22:03. Base 131 file, candidato 132, 7 differenze. Confronto dopo l’applicazione, 132 su 132 identici al candidato. Percorsi relativi a `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/` e `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/gh121/stage/`. Modulo nuovo per preferenza e apertura, Dashboard per il controllo e cinque pagine per i soli collegamenti staff.

| File | MD5 prima | MD5 dopo |
|---|---|---|
| `src/apps/staff/components/StaffWhatsApp.jsx` | nuovo | 0e60a822b7f8f923010eb35dc5a863a3 |
| `src/apps/staff/pages/Calendar.jsx` | 1b5c312ba646d275a1286f12ce2ea070 | 32a6fa7c41bbb636984043ebc11fbe37 |
| `src/apps/staff/pages/ClientDetail.jsx` | e3d513819c1e0db9a3e02bccd4c995cc | 50eddcbac1f3415ec8fc74a792afb016 |
| `src/apps/staff/pages/Contacts.jsx` | 4c7a233afb16964c4f95c2306eec23bd | fcf26b465163113b5a4f693c2084ae2d |
| `src/apps/staff/pages/CustomerRequests.jsx` | 9793511c33c1869d8690639a4349254b | 1e8e1c49005e39cfe7b2cfbb95c7f0b6 |
| `src/apps/staff/pages/DailyAppointments.jsx` | 4d609c014fbfb61f4f99e0aafed5885e | 66940746b82508c150f53c297c9d37d8 |
| `src/apps/staff/pages/Dashboard.jsx` | c91efa9d9b9efd412fbc8dc068b46230 | fc6a9324e16ed9fd9fdd318ef8d2fe8e |

Ottavo file, questo registro nuovo `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/docs/consegne/GH-121-whatsapp-con-sierra-chat-esito.md`. Stat del solo codice prima di aggiungere il registro alle 19:22:12, verifica degli spazi superata.

```text
 src/apps/staff/components/StaffWhatsApp.jsx | 111 ++++++++++++++++++++++++++++
 src/apps/staff/pages/Calendar.jsx           |   5 +-
 src/apps/staff/pages/ClientDetail.jsx       |   5 +-
 src/apps/staff/pages/Contacts.jsx           |   3 +-
 src/apps/staff/pages/CustomerRequests.jsx   |   3 +-
 src/apps/staff/pages/DailyAppointments.jsx  |   5 +-
 src/apps/staff/pages/Dashboard.jsx          |   5 ++
 7 files changed, 129 insertions(+), 8 deletions(-)
```

Il commit locale di codice e registro è esplicitamente richiesto nella chiusura del mandato. Per la verifica complessiva sul commit usare `git --no-optional-locks diff --stat 25a5e48 HEAD`. Nessun push, merge o deploy.

## Errori propri e limiti

- **Scoperta.** Avevo dato a uno script temporaneo il nome copy.py, in conflitto con il modulo standard del server. Corretto l’avvio con python3 -P prima di usare la sonda. Il primo tentativo nella finestra ospite di Chrome ha incontrato una scelta iniziale del browser. Ho usato una scheda locale su un’origine dedicata, senza cambiare impostazioni o accettare finestre di consenso.
- **Scoperta.** In due dei quattordici campioni iniziali, le altre schede mostravano ancora l’indirizzo precedente dopo la rimozione della chiave. Il confronto automatico si è fermato. Ho aggiunto la rilettura al clic. Alle 19:21:27 ho riprodotto il cambio prima dell’evento storage e intercettato l’apertura. Risultato «PASS · preferenza rimossa prima del clic · wa.me intercettato». Confermato il ripristino dopo ricarica. Il test iniziale resta distinto dal giro finale.
- **Scoperta.** Nessuna prova del flusso autenticato o su dati reali. I pulsanti sono verificati nei punti di costruzione e apertura con dati sintetici, senza inviti effettivi o cambi di stato. Nessuna approvazione data nel browser. Resta la prova integrata dopo la pubblicazione.

## Passo finale di Luigi

Dopo il deploy, con Sierra Chat 0.6 installata sull’iMac, aprire la Dashboard clienti in Chrome 116, attivare l’interruttore, aprire una scheda cliente e premere WhatsApp. Controllare che Chrome indichi Sierra Chat e verificare la scelta «Consenti sempre» se proposta. Controllare destinatario e bozza senza inviare. Sul telefono, con il suo interruttore predefinito spento, lo stesso gesto deve conservare il percorso WhatsApp consueto. Per tornare a wa.me sull’iMac basta spegnere la preferenza. **Cosa non ti torna?**

## Ultima revisione

16/12/2026, 19:23:41 CET. **Recuperi 0 · Passaggi richiesti a Luigi durante l’esecuzione 0 · Tempo aggiunto dalla prova mirata 49 secondi.**
