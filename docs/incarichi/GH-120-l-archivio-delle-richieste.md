# Incarico GH-120 — L'archivio delle richieste

**Progetto di appartenenza: Grooming Hub SaaS** — root `/Users/luigimaisto/Desktop/grooming-hub-web/`, worktree applicativo `webapp/`. Canone adottato: 1.3.
**Per:** Codex (una sola sessione, con una sosta dichiarata) · **Da:** Luigi · **Data:** 15 dicembre 2026
**Nasce da:** la risposta di Davide del 15/12 (`docs/workflows/flussi-operativi-salone.md`, sezione 12), il registro di `GH-119` e la consegna `CD-14`, verificata dalla regia il 15/12 alle 06:15.
**Fonte di design:** `docs/consegne/CD-14-consegna/CD-14-handoff.md` (MD5 `79dfcc976491901eef27b602ae4edfcb`), §2–§8 e §11, e le tavole in `project/`. Dove questo incarico e l'handoff dicono cose diverse, vale l'incarico: l'handoff propone, qui c'è ciò che Luigi ha deciso.

**Base:** ramo `main`, commit `c468092`. Dopo quel commit possono esserci solo commit di `docs/`. Impronte MD5 dei file del perimetro, misurate dalla regia il 15/12 alle 07:32 su `webapp/`:

| File | MD5 |
|---|---|
| `src/apps/staff/pages/CustomerRequests.jsx` | `3264c5545e4a44f63dfad62778387fd6` |
| `src/apps/staff/lib/database.js` | `237402102a427d21fa34afafa385fcc0` |
| `src/apps/staff/pages/ClientDetail.jsx` | `180b58d9de1e4bb9ce7caad5f9158945` |
| `src/apps/staff/styles/gh15-staff.css` | `2688b83916f4e9467b3c96053dade9fb` |
| `scripts/rls-tests/run.mjs` | `18347c085d964a5cf11f97299bd1b437` |

Se un'impronta non coincide, fermati e dichiaralo. Nessun altro incarico aperto tocca questi file.

**Perimetro:**

- i cinque file della tabella;
- file nuovi sotto `src/apps/staff/` (componenti, funzioni che compongono le frasi, CSS dell'archivio), dichiarati nel registro;
- **un** file nuovo in `supabase/migrations/`, solo se serve una lettura dal database che oggi non c'è (vedi punto 2), di sole aggiunte;
- un file di smontaggio in `scripts/rls-tests/`, se crei dati di prova;
- il registro di consegna.

Fuori: tutto il resto, in particolare `StaffRequestAlerts.jsx`, `StaffKit.jsx`, l'app cliente, le funzioni che scrivono le richieste, il registro di `GH-119` e quello di `GH-113`.

**Database**, nelle tre categorie del canone:

- **lettura del demo:** ammessa;
- **dati di prova temporanei sul demo:** ammessi, con smontaggio scritto prima della prova. Il demo ha 0 richieste: per vedere l'archivio servono richieste di prova, con nomi `[DEMO GH-120] …`;
- **qualunque accesso al prodotto:** no. Se scrivi una migrazione, nel prodotto la applica la regia dopo la consegna, con l'autorizzazione di Luigi.

Nessun push, merge o deploy.

## Da dove nasce

Davide, per iscritto a Luigi il 15/12: *«nella schermata in cui ovviamente mi vengono segnalate le richieste dei clienti non c'è più nulla, quindi io non ho uno storico e non ho la possibilità di interrogarlo»*.

Oggi la pagina «Richieste» (`/requests`, `CustomerRequests.jsx`) carica solo le richieste in attesa e le ritirate degli ultimi 5 giorni (`getAppointmentRequestsForStaff`, `database.js` 1299–1328). Confermate e rifiutate spariscono appena il salone risponde. Dal 15/12 alle 05:48 il registro `appointment_request_events` (`GH-119`) annota ogni cambio di stato; nel prodotto contiene 11 fotografie (`SNAPSHOT`), una per richiesta.

## Cosa fare

### 1. Due viste nella pagina «Richieste»

Un selettore «Da gestire» · «Archivio», come nell'handoff §2.1 e nella tavola `Main`.

- **«Da gestire» è la pagina di oggi**, con gli stessi dati, le stesse richieste e le ritirate degli ultimi 5 giorni. **Decisione di Luigi del 15/12:** le ritirate recenti restano qui e compaiono anche nell'archivio.
- La casella «In attesa persona» diventa **«In attesa»**, con le misure dell'handoff §11.5 (tre caselle su una riga a 375px). Il numero non cambia.

### 2. L'archivio legge il registro

L'archivio mostra tutte le richieste chiuse: confermate, rifiutate, ritirate, e quelle **eliminate** con il cane, che esistono solo nel registro (handoff §8). La fonte è l'ultimo evento di ogni `request_id` nel registro del salone, unito alla richiesta se esiste ancora.

**Il filtro e il conteggio si fanno nel database, non in pagina** (handoff §12.11): con centinaia di richieste l'anno l'elenco non si scarica tutto. Se per farlo serve una vista o una funzione nuova, scrivila nel file di migrazione e dichiara quale delle due e perché. Vincoli:

- **di sole aggiunte**; nessuna tabella esistente cambia;
- **il cliente non deve poter leggere l'archivio**: se è una funzione `security definer`, controlla l'accesso staff al salone dentro la funzione; se è una vista, deve rispettare le regole di accesso di chi la legge (`security_invoker`);
- restituisce il conteggio totale dei risultati, non solo la pagina mostrata.

### 3. Interrogarlo

Come nell'handoff §2.2, §4 e §5:

- **ricerca per cane o proprietario**, sempre in vista;
- **esito**: Tutte · Confermate · Rifiutate · Ritirate. «Tutte» comprende le eliminate;
- **periodo**: menu a tendina. **Guarda il giorno d'arrivo** della richiesta (`created_at`, oppure l'evento `INSERT`). Decisione di Luigi del 15/12, in attesa di conferma da Davide: scrivi il criterio in un punto solo, perché potrebbe cambiare;
- dalla più recente, con «Mostra le altre N»;
- i testi vuoti dell'handoff §4.

**I filtri e la richiesta aperta stanno nell'indirizzo della pagina** (handoff §8, ultima riga; §10, domanda 5): tornando indietro dalla scheda di un cane si ritrova la stessa lista e la stessa richiesta.

### 4. La storia di una richiesta

Le frasi dell'handoff §3, righe 1–10, e il riquadro «Prima del registro». Il gesto si riconosce confrontando lo stato prima e dopo, con le regole della tabella in fondo all'handoff §8.

- **La data dell'appuntamento confermato si legge dal registro degli appuntamenti** (`appointment_events`, `GH-113`): l'evento `INSERT` di quell'`appointment_id` porta `scheduled_at` com'era alla creazione. Se manca, l'ultimo evento disponibile per quell'appuntamento, e la frase dice solo «Il salone ha confermato la richiesta.» senza data se non c'è nessun dato. Misurato dalla regia nel prodotto alle 06:15: delle 3 richieste confermate, 1 ha l'evento `INSERT` e 2 hanno solo il `SNAPSHOT` del 4/11.
- **La frase 9, seconda parte** («Alternative proposte per ultime»), compare solo se la fotografia ha alternative. Nel prodotto oggi non succede per nessuna delle 11 (misurato alle 06:15): scrivila comunque, è una condizione.
- Chi ha agito: «Cliente», «Salone», «Sistema». Mai una persona.

### 5. Dalla scheda del cane

Come nell'handoff §2.4 e nella tavola `Scheda-cane`: una riga «Storico delle richieste» che apre l'archivio filtrato **per `pet_id`**, con l'etichetta «Solo … · …» e «Togli». Nient'altro cambia nella scheda.

### 6. Gli scostamenti firmati

Decisione di Luigi del 15/12 sull'handoff §11:

- **firmati, solo dentro l'archivio, la storia e la riga della scheda del cane:** 1 (bersagli a 44px a tutte le larghezze), 2 (filtro acceso con bordo 2px `--color-primary-hover` su `--gh-tint`), 3 (etichetta «Confermata» in `--color-text-primary` su `--color-success-bg`; etichette neutre in `--color-text-primary`);
- **rifiutato:** 4. I pannelli dell'archivio restano come quelli del resto del gestionale oggi;
- **già deciso da Luigi:** 5, «In attesa».

## Cosa non è in questo incarico

- **Il nome del proprietario nel registro** (handoff §12.3): decisione di Luigi, non si aggiunge. Per una richiesta eliminata si legge «Proprietario non più disponibile».
- **Il controllo fra stato delle richieste e registro** (handoff §12.1): lo fa la regia nel controllo giornaliero.
- **La nota scritta a mano e l'esito dopo WhatsApp.**
- **I gesti sulle richieste aperte**, il passaggio a WhatsApp, l'app cliente.

## Invarianti

- **I conteggi delle richieste da gestire non cambiano**: le tre caselle in cima, il numero accanto a «Da gestire» e il contatore nel menu (`StaffRequestAlerts.jsx`, MD5 `ab194581341c583e080a45c9bcc4582b`, non si tocca) contano `counts.actionable`, `needsBooking`, `waitingCustomer` come oggi. **Nessun numero dell'archivio entra lì.**
- **Le funzioni del database che scrivono le richieste non cambiano**: le sette impronte di `GH-119` (registro `docs/consegne/GH-119-le-richieste-hanno-una-storia-esito.md`), da rimisurare prima e dopo sul demo.
- **Il registro di `GH-119` e i suoi permessi non cambiano**: la funzione `gh119_capture_appointment_request_event` resta `9d8a8232ea83cd540824c89f9465b5a8`.
- **Solo token del design system**, nessun colore nuovo.
- **Dati di prova** con nomi inventati e marcati `[DEMO GH-120]`. Non usare «Fiocco»: è il nome di un cane vero del salone, finito per errore della regia nell'esempio di `CD-14`.

## Che cosa non ho misurato

- **Il demo**: 0 richieste il 15/12 alle 04:29 secondo Codex (`GH-119`); non lo raggiungo.
- **Come si comporta l'archivio con centinaia di righe**: nessuna misura. Dichiara come pagini e con quale dimensione.
- **La pagina «Richieste» di oggi a schermo**: né io né la UI l'abbiamo vista. Fotografa la vista «Da gestire» prima e dopo, a 375 e 1365.

## La prova mirata, prima di implementare

La premessa più critica: **il cliente non deve leggere l'archivio.** L'archivio è la prima lettura del registro fuori dal pannello del database, e il registro contiene richieste di tutti i clienti del salone. Prima della pagina: scritta la lettura nuova (vista o funzione), mostra sul demo che lo staff del salone la legge, il cliente di prova legge 0 righe, e lo staff di un altro salone legge 0 righe.

Se ritieni più critica un'altra premessa, dillo.

## La sosta

Se scrivi una migrazione, il demo non la riceve da te: **la incolla Luigi nell'editor SQL del demo.** Fermati, consegna a Luigi percorso e MD5 del file, e riprendi quando dice «applicato». Primo gesto alla ripresa: verificare che la lettura nuova esista e che le impronte delle invarianti non siano cambiate.

## Controprove

Dichiara nel registro. **Testi esatti e misure.** Le attese vengono dall'handoff di `CD-14`, non dal codice.

- **Accessi**, nella suite `scripts/rls-tests/run.mjs`: staff 1+ righe, cliente 0, staff estraneo 0.
- **Le richieste di prova sul demo**, almeno: una confermata dopo un giro di 2 alternative; una rifiutata; una ritirata; una eliminata con il suo cane. Nell'archivio, quattro righe con le etichette giuste; nella storia della prima, le **due alternative leggibili dopo la conferma** e la frase «Il cliente ha scelto la …».
- **Le frasi**, una per gesto dell'handoff §3, lette sullo schermo e confrontate con il testo dell'handoff.
- **I filtri**: ricerca per cane, per proprietario, ciascun esito, un periodo; il conteggio uguale alle righe mostrate più quelle dietro «Mostra le altre N».
- **L'indirizzo**: aperta una richiesta con un filtro acceso, apri il cane e torna indietro: stessa lista, stessa richiesta.
- **Dalla scheda del cane**: l'archivio si apre filtrato per quel cane; «Togli» toglie il filtro.
- **I conteggi da gestire** uguali prima e dopo, con le stesse richieste.
- **375 e 1365**: nessuno sbordo, bersagli 44, tre caselle in cima su una riga a 375.
- **Le cinque domande del canone**, in particolare la 2 e la 5.
- **Invarianti del database**: impronte prima e dopo.
- **Smontaggio**: residui a zero.
- **Build verde**; `git diff --stat` con i soli file del perimetro.

Ogni rilievo porta la parola **scoperta** o **recupero**. In fondo: recuperi, passaggi richiesti a Luigi, tempo aggiunto dalla prova mirata.

## Passo finale — lo guarda Luigi

Dopo il deploy, sul telefono e sul computer del banco: apri «Richieste», passa ad «Archivio», cerca un cane, filtra «Rifiutate», apri una richiesta e leggine la storia; dalla scheda di un cane, apri il suo storico. Poi lo guarda Davide. La domanda è **«cosa non ti torna?»**, non «funziona?».

## Chiusura

Registro in `docs/consegne/GH-120-l-archivio-delle-richieste-esito.md`, committato col codice. In testa: versione e impronta MD5 del canone letto. Niente push, niente merge, niente deploy.
