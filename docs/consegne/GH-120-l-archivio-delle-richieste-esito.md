# GH-120 - L'archivio delle richieste

Canone 1.3 adottato e letto per intero, MD5 `be5f2d64efa553ec5d34a194c71418b6` su `/Users/luigimaisto/Desktop/_metodo/CANONE.md`.

**Completato sul demo `qttpinkslhenxrsbhhhg` e in locale.** Sosta 15/12/2026, 09:32 CET: atto preparato da Codex, applicato da Luigi sul demo. In produzione, prima del deploy, serve lo stesso atto a cura della regia. Nessun accesso al prodotto.

## Preflight

Radice di tutti i percorsi relativi: `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/`. Apertura 09:30 CET (date). `git status --short --branch` e `git log -5 --oneline --name-only`: main, base c468092, HEAD a97dfb2, solo docs dopo la base. SQL e rollback non versionati preesistenti fuori perimetro.

MD5 con `md5` alle 09:30–09:32, coincidenti con mandato e handoff:

| Percorso | MD5 iniziale |
|---|---|
| docs/incarichi/GH-120-l-archivio-delle-richieste.md | b6c095763e0d4fe98f775fd100912268 |
| docs/consegne/CD-14-consegna/CD-14-handoff.md | 79dfcc976491901eef27b602ae4edfcb |
| src/apps/staff/pages/CustomerRequests.jsx | 3264c5545e4a44f63dfad62778387fd6 |
| src/apps/staff/lib/database.js | 237402102a427d21fa34afafa385fcc0 |
| src/apps/staff/pages/ClientDetail.jsx | 180b58d9de1e4bb9ce7caad5f9158945 |
| src/apps/staff/styles/gh15-staff.css | 2688b83916f4e9467b3c96053dade9fb |
| scripts/rls-tests/run.mjs | 18347c085d964a5cf11f97299bd1b437 |
| src/apps/staff/components/StaffRequestAlerts.jsx | ab194581341c583e080a45c9bcc4582b |
| supabase/migrations/20261214092701_gh119_appointment_request_events.sql | 1fe86fdfd384d5bb94fafc5456760a4f |

09:31 CET, connettore SQL demo, query delle sette funzioni di GH-119 etichettate per proname, MD5 di pg_get_functiondef confrontati con `docs/consegne/GH-119-le-richieste-hanno-una-storia-esito.md` e con il mandato GH-120: 0 scarti.

| Funzione | Demo prima |
|---|---|
| submit_appointment_request | edb274701917905b13ee951f78ca4dbe |
| propose_appointment_request_alternatives | c69f733a3810b56bef39b81656ffb3b0 |
| respond_appointment_request_slot | 1143698888aecdc72b8bf6263f660334 |
| resolve_appointment_request_local | 16381d63661a8cde5f123904a70a6be6 |
| resolve_appointment_request | 48bd63fae5fdde7164120fd1c1b2856e |
| resolve_appointment_request_with_duration | 4f1e5558c343cdef15d14510bd9f80f5 |
| withdraw_appointment_request | 84586c4957dade6cd05fc48df36a8f53 |
| gh119_capture_appointment_request_event | 9d8a8232ea83cd540824c89f9465b5a8 |

Alle 09:31:30, count(*) su appointment_requests e appointment_request_events: 0 e 0. pg_class e pg_policies sul registro: RLS attiva, authenticated=r, unica policy appointment_request_events_staff_select SELECT con has_tenant_any_staff_access(tenant_id). to_regclass('public.staff_request_archive') nullo. La SELECT della vista ha restituito 0 righe senza errori: non vale come prova dei ruoli.

## Atto

`supabase/migrations/20261215083240_gh120_staff_request_archive.sql`, MD5 `5786315d001dfcd1f3e0340374a7684a` (md5, 09:32). Vista security_invoker per mantenere RLS e permessi di chi legge e usare filtri, conteggio esatto e intervallo di PostgREST sulla stessa relazione. Ultimo evento per salone e richiesta prima del filtro; data di chiusura distinta dall'arrivo. Senza richiesta né INSERT non si inventa una data di arrivo. La data confermata privilegia INSERT di GH-113, con ripiego sull'ultimo evento. Nessun dato del proprietario letto per DELETE.

## Ripresa e prova mirata

15/12, 09:53:45 CET, dopo il «fatto» di Luigi. Connettore demo: vista presente, security_invoker=true, authenticated=r, MD5 pg_get_viewdef 897b59fb2f15a2bbf0d71451a48d32c5, RLS dei due registri staff; otto impronte come sopra. Alle 09:54:16: 7 pet, 8 appuntamenti, 8 eventi GH-113 (max 8), 24 scollegamenti, 0 richieste, eventi GH-119, righe archivio e marker.

Smontaggio scritto prima della suite. Prima di toccare la pagina, Node 24.21.0 scripts/rls-tests/run.mjs, entrambi i marker [DEMO GH-120], ref demo obbligatorio. Sulla stessa conferma di Mario, SELECT con count exact per salone e richiesta: staff 1 approved, cliente 0, staff estraneo 0; conteggi 1/0/0, nessun errore. 66 PASS, 0 FAIL, 0 SKIP. Pulizia ordinaria suite: 0 residui. Scoperta alle 09:57:24: restano le tracce attese 39–50 GH-119, 118–132 GH-113 e 2 scollegamenti GH-44; smontaggio ristretto a questi ID.

## Prove e misure (15/12, CET)

**Scoperta, demo vivo.** Primo smontaggio alle 09:57:45: 7/8/8/24 come prima, 0 richieste, eventi e marker. Poi sette pet sintetici con prefisso [DEMO GH-120], sonde permanenti staff e Mario via supabase-js. Richieste tramite RPC, eliminazione del solo Lampo per cascata. Browser Chromium headless, Vite locale 127.0.0.1:4182, fuso Roma, rete limitata al demo e localhost. Sessione di prova in contesto effimero. Nessun invio WhatsApp.

**Scoperta, confronto CD-14 §3–5 con DOM** (innerText, atteso = letto salvo i dati di esempio). Dalle 09:58, quattro chiuse più tre pending distinti:

| Prova | Misura |
|---|---|
| Elenco reale | «4 richieste chiuse, dalla più recente»: Lampo «Scheda eliminata», Nuvola «Ritirata», Zeta «Rifiutata», Pixel «Confermata». «Proprietario non più disponibile» su Lampo, niente telefono o link. |
| 1 · Cliente | «Richiesta inviata per venerdì 15 gennaio, mattina (9–13) · Bagno. Ha lasciato una nota sul manto.» Su Zeta termina a «Bagno.» |
| 2 · Salone | «Il salone ha proposto due alternative:» con «sabato 16 gennaio alle 09:30» e «martedì 19 gennaio alle 16:00». Evento 52: due proposte; evento 54: zero. Entrambe leggibili dopo la conferma. |
| 2b · Salone | «Il salone ha proposto altre tre alternative (giro 2):» con le due precedenti e «mercoledì 20 gennaio alle 17:00». |
| 3 · Cliente | «Il cliente ha scelto la seconda: martedì 19 gennaio alle 16:00.» Confronto HH:mm tra le proposte e la scelta HH:mm:ss. |
| 4 e 4b · Cliente | «Il cliente ha rifiutato le alternative e ha indicato un'altra data: martedì 19 gennaio, pomeriggio (13–19).» Poi «Il cliente ha rifiutato le alternative, senza indicare un'altra data.» |
| 5 · Salone | «Il salone ha confermato la richiesta: appuntamento martedì 19 gennaio alle 16:00.» GH-113 15:00Z, non la data desiderata. |
| 6, 7, 8 | «Il salone ha rifiutato la richiesta.» «Il cliente ha ritirato la richiesta.» «La scheda di [DEMO GH-120] Lampo è stata eliminata, e la richiesta con lei. Questa storia resta.» |
| 10 · Salone | Aggiornamento della sola fascia su Bit: «Il salone ha aggiornato la richiesta.» |
| Filtri | «Pixel» 1, «rossi» 3 (nessun proprietario per Lampo); Confermate 1, Rifiutate 1, Ritirate 1; dicembre 2026 = 4 benché le date desiderate siano in gennaio. «Nessuna richiesta per «Pixel» a novembre 2026», «Il filtro sul periodo guarda il giorno in cui la richiesta è arrivata.», «Togli i filtri» torna a 4. |
| Pagine | Altri quattro ritiri di Bit e un nuovo pending dalle 10:05. 8 = 6 + «Mostra le altre 2», poi 8 visibili. PostgREST count exact, range di 6, ordine closed_at decrescente poi request_id. Non misurate centinaia di righe. Periodi da agosto 2026 (GH-08), intervalli a mezzanotte di Roma, criterio su arrived_at in getRequestArchive. Senza arrivo noto: solo senza filtro periodo. |

**Scoperta, prova locale distinta (9 · Sistema).** Il demo non aveva SNAPSHOT. Intercettate solo le risposte di lettura nel browser, nessun evento artificiale nel registro. Riquadro «Prima del registro»: «Il registro delle richieste è attivo dal 15 dicembre 2026. Di questa richiesta conosciamo solo queste date, non i passaggi in mezzo.» Mostra Arrivata, Ultima risposta del salone e Ultima risposta del cliente; non Ritirata se nulla. «Inizio del registro. La richiesta in quel momento era rifiutata.» e «Alternative proposte per ultime: giovedì 10 dicembre alle 15:00 · venerdì 11 dicembre alle 16:30». Senza alternative: solo «Inizio del registro. La richiesta in quel momento era confermata, con appuntamento martedì 19 gennaio alle 16:00.» Data appuntamento rimossa nella risposta locale: «Il salone ha confermato la richiesta.» Priorità INSERT poi ultimo GH-113 verificata nella definizione della vista, non su un appuntamento storico del prodotto.

### Cinque domande

1. **Scoperta:** ricerca, filtro, cronologia e apertura scheda si completano. Il registro conserva anche la cancellazione.
2. **Scoperta:** a 375 e 1365, stessa base con tre aperte e una ritirata recente prima/dopo: «Da gestire» 2, «Da prenotare» 1, «In attesa persona» → «In attesa» 1. Menu 2, selettore 2. La ritirata figura in entrambe le viste, non tra le azioni. Anche con 8 chiuse e 5 ritirate recenti, 2/1/1. StaffRequestAlerts MD5 finale ab194581341c583e080a45c9bcc4582b.
3. **Scoperta:** pending dalla tabella e chiuse dall'ultimo evento concordano sui casi vivi. La verifica giornaliera di eventuali buchi del trigger resta alla regia. La connessione SQL senza identità staff vede 0 nella vista anche con 4 chiuse: conteggi positivi verificati nella sessione staff.
4. **Scoperta:** scheda → «Storico delle richieste», «1 richiesta chiusa · l'ultima confermata il 15/12» → «Solo [DEMO GH-120] Pixel · Mario Rossi», 1 riga per pet_id. «Togli» riporta a tutte. Anche Otto senza chiuse resta identificato. Niente apertura per Lampo; invariati i gesti sulle aperte.
5. **Scoperta:** filtro dicembre, Pixel in seconda pagina, apertura scheda e ritorno via browser (375) e «Indietro» della scheda (1365): stessa URL con periodo=2026-12, pagine=2 e aperta=UUID, stessi otto testi in ordine e stessa cronologia. «‹ Archivio» sul telefono riporta all'elenco.

### Misure visive

**Scoperta.** Catture temporanee della vista operativa fuori Git, come da perimetro: /tmp/gh120-before375.png e before1365.png (09:58, stesso prefisso), after375.png e after1365.png (10:03, prime quattro chiuse); final375.png e final1365.png dopo la prova di paginazione. Misure con getBoundingClientRect/scrollWidth e controllo dei testi. A 375: selettore 349×52, filtri 349×148, quattro esiti su una riga, storia singola. A 1365: selettore 360×52, filtri 1140×44, periodo 210, lista 640 + 20 + storia 480. Larghezze documento 375/1365; minimo nuovi bersagli 44, ingresso scheda 48. Filtri attivi 1 px bordo + 1 px interno sul fondo tint; pannelli del gestionale, etichette con testo primario.

**Recupero.** Lo stile inline dello StaffKit imponeva 0,19em anche dopo la prima regola: «Da prenotare» 98,06 su 94,67 px. Override solo nelle caselle Richieste: 0,12em (1,14 px), padding 10, nowrap, testi 70,41/90,08/62,39 px, tre celle da 115,67×66,34 e numeri a y=234,34. Secondo controllo alle due larghezze dopo correzione della variabile del test browser. Nessun intervento sul kit.

### Chiusura tecnica

**Scoperta.** 10:09:47: 6 pet sintetici restanti, 1 appuntamento, 10 richieste attuali, 29 eventi GH-119, 1 GH-113. Smontaggio demo con controllo salone, account, UUID e marker (MD5 f74f5f2e7d1e83b332641d4b5275fcdc). Alle 10:09:52: 7 pet, 8 appuntamenti, 8 eventi GH-113 max 8, 24 scollegamenti; richieste 0, eventi GH-119 0, marker 0, GH-52 0. A smontaggio avvenuto, lato staff: «Ancora nessuna richiesta chiusa», «Quando il salone conferma o rifiuta una richiesta, o il cliente la ritira, la ritrovi qui con la sua storia.» Filtri visibili, nessun conteggio. Sonde permanenti conservate.

**Scoperta.** 10:10 CET, rieseguite le query del preflight: tutte e otto le impronte finali identiche alla colonna Demo prima, stessa ACL e policy GH-119, stessa definizione della vista della ripresa. Confronto con i riferimenti GH-119 del mandato, non con una nuova lettura del prodotto. Build npm run build Node 24.21.0: 187 moduli in 1,30 s, avvisi Browserslist e chunk JS 765,57 kB. Nessun push, merge, deploy, accesso al prodotto o modifica fuori incarico.

## File del commit

| File | Intervento |
|---|---|
| supabase/migrations/20261215083240_gh120_staff_request_archive.sql | Unica aggiunta DB: vista e SELECT. |
| scripts/rls-tests/run.mjs | Prova mirata a tre ruoli. |
| scripts/rls-tests/teardown-gh120-archive.sql | Smontaggio suite e fixture sintetiche demo. |
| src/apps/staff/lib/database.js | Archivio, etichetta della scheda e storia, in sola lettura. |
| src/apps/staff/lib/requestHistory.js | Confronto eventi e frasi CD-14. |
| src/apps/staff/pages/CustomerRequests.jsx | Selettore e titolo casella. |
| src/apps/staff/pages/ClientDetail.jsx | Ingresso e ritorno solo per provenienza archivio. |
| src/apps/staff/components/RequestArchive.jsx | Filtri, pagine, URL e ingresso scheda. |
| src/apps/staff/components/RequestStory.jsx | Storia e fotografia. |
| src/apps/staff/styles/gh15-staff.css | Tre caselle solo pagina richieste. |
| src/apps/staff/styles/request-archive.css | Presentazione circoscritta alle nuove superfici. |
| docs/consegne/GH-120-l-archivio-delle-richieste-esito.md | Questo registro, stesso commit; hash con git log -1 -- sul file. |

## Tempi e passaggi

- 09:30–09:32 preparazione, sosta esclusa fino alle 09:53:45, prove finite 10:10 CET. Prova mirata integrata nella suite, senza seconda esecuzione: dalla misura iniziale 09:54:16 alla rilettura 09:57:24, 3 min 08 s inclusi preparazione e smontaggio scritto; costo isolato non cronometrato.
- Recuperi: spaziatura inline e verifica browser come sopra. Un passaggio richiesto a Luigi: applicazione vista demo, conclusa. Produzione: solo regia con autorizzazione di Luigi, applicare prima la vista, verificare forma e accessi, poi deploy a cura di Luigi. Nessun secondo atto distruttivo.
- Dopo il rilascio, Luigi su telefono e computer del banco: Richieste → Archivio → cerca cane → Rifiutate → storia; poi storico dalla scheda. Davide: «cosa non ti torna?»
