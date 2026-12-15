# Incarico CD-14 — L'archivio delle richieste

**Progetto:** Grooming Hub — root `~/Desktop/grooming-hub-web/`.
**Per:** chat UI (chi compone) · **Da:** Luigi · **Data:** 15 dicembre 2026
**Nasce da:** la risposta di Davide del 15/12 (`docs/workflows/flussi-operativi-salone.md`, sezione 12) e dal registro delle richieste di `GH-119`, attivo nel prodotto dal 15/12 alle 05:48.
**Esito atteso:** composizione, non codice. Consegna in `Prototipo/CD-14-consegna/`, nella forma di `CD-13`: tavola Design e handoff.

**Perimetro:** una tavola Design e il suo handoff. Leggi il codice, non lo modifichi. Non vedi il prodotto né i dati dei clienti: i nomi nella tavola sono inventati e riconoscibili come tali. Nessuna struttura dei dati si decide qui: se la tua proposta chiede un dato che non c'è, lo dichiari.

**Base misurata:** ramo `main`, commit `05a8005`, il 15/12 alle 05:55. Impronte MD5 dei file da leggere:

| File | MD5 |
|---|---|
| `src/apps/staff/pages/CustomerRequests.jsx` | `3264c5545e4a44f63dfad62778387fd6` |
| `src/apps/staff/lib/database.js` | `237402102a427d21fa34afafa385fcc0` |
| `src/apps/staff/components/StaffRequestAlerts.jsx` | `ab194581341c583e080a45c9bcc4582b` |
| `src/apps/staff/styles/gh15-staff.css` | `2688b83916f4e9467b3c96053dade9fb` |
| `src/apps/staff/pages/ClientDetail.jsx` | `180b58d9de1e4bb9ce7caad5f9158945` |
| `supabase/migrations/20261214092701_gh119_appointment_request_events.sql` | `1fe86fdfd384d5bb94fafc5456760a4f` |

Se un'impronta non coincide con quella che misuri tu, fermati e dichiaralo.

## Da dove nasce

Davide, per iscritto a Luigi il 15/12:

> «Non perdo il controllo: nella schermata in cui ovviamente mi vengono segnalate le richieste dei clienti non c'è più nulla, quindi io non ho uno storico e non ho la possibilità di interrogarlo.»

Il problema non è il controllo, è la memoria. La pagina «Richieste» dello staff (`CustomerRequests.jsx`) mostra solo:

- le richieste **in attesa** (`status = pending`);
- quelle **ritirate negli ultimi 5 giorni** (`RECENT_WITHDRAWN_REQUEST_DAYS = 5`, `database.js` riga 26), sotto il titolo «Ritirate negli ultimi 5 giorni».

Una richiesta **confermata o rifiutata sparisce** dalla pagina il momento in cui il salone risponde (`getAppointmentRequestsForStaff`, `database.js` righe 1299–1328). Non esiste un altro posto dove ritrovarla.

## I dati con cui comporre (misurati)

**Le richieste nel prodotto, il 15/12 alle 05:55:** 11 in tutto, da 4 clienti e 4 cani, dall'11 settembre al 13 dicembre: 3 confermate, 4 rifiutate, 4 ritirate. Nessuna in attesa. Sono poche oggi, ma l'archivio deve reggere un salone con centinaia di richieste l'anno: il prodotto è pensato per altri saloni.

**Le vecchie richieste «legacy»** (appuntamenti creati dal cliente prima del modulo strutturato) oggi in attesa sono 0. Non le comporre.

**Cosa sa una richiesta** (tabella `appointment_requests`, lette dallo staff con `APPOINTMENT_REQUEST_SELECT`, `database.js` riga 31): il cane e il suo proprietario con telefono, il servizio, la data desiderata e la fascia, le condizioni del manto e la nota libera, l'età dichiarata, lo stato, la data di arrivo, l'ultima risposta del salone, l'ultima risposta del cliente, la data del ritiro, l'appuntamento creato se è stata confermata (con data e ora).

**Cosa sa il registro** (`appointment_request_events`, da `GH-119`): una riga per ogni cambio di stato, con l'ora, chi ha agito come ruolo (`customer`, `staff`, `system`, **mai la persona**: il salone usa un accesso solo, decisione di Luigi del 28/8), lo stato prima e lo stato dopo. Gli eventi che possono comparire, ricavati dal codice delle funzioni:

| Gesto | Chi | Cosa cambia fra prima e dopo |
|---|---|---|
| richiesta inviata | cliente | nuova riga, stato «in attesa» |
| alternative proposte | salone | 2 o 3 alternative con data e ora; giro delle proposte +1 |
| il cliente sceglie un'alternativa | cliente | risposta «accettata», data e ora scelte |
| il cliente le rifiuta tutte | cliente | risposta «rifiutata»; può indicare una nuova data e fascia |
| richiesta confermata | salone | stato «confermata», collegata a un appuntamento |
| richiesta rifiutata | salone | stato «rifiutata» |
| richiesta ritirata | cliente | stato «ritirata» |
| richiesta eliminata | salone o sistema | la riga sparisce (succede se si elimina il cane); il registro resta, con il nome del cane |

**Il registro non contiene** la nota libera sul manto né l'età dichiarata: per scelta, non entrano in un archivio che non si cancella. Contiene solo un sì/no «c'era una nota».

**Il limite delle 11 richieste vecchie:** la loro storia comincia con una fotografia del 15/12 alle 05:48 (`SNAPSHOT`, chi = sistema). Le alternative che il salone aveva proposto allora sono perse. La tavola deve dirlo onestamente, senza inventare passaggi.

## Cosa ti chiediamo

### 1. Ritrovarle tutte

Dove vivono le richieste chiuse rispetto a quelle da gestire: la stessa pagina con due viste, una sezione sotto, o altro. La richiesta da gestire resta la cosa più urgente sullo schermo; l'archivio non la deve spingere giù.

### 2. Interrogarle

«Interrogarlo» è la parola di Davide. Componi il modo di cercare e filtrare: almeno **per cane o proprietario**, **per esito** (confermata, rifiutata, ritirata) e **per periodo**. Decidi tu quale filtro è in vista e quale si apre, e motiva. Componi anche il risultato vuoto («nessuna richiesta per Fiocco a novembre»).

### 3. Leggerne la storia

Aprendo una richiesta chiusa, la sua cronologia: una riga per evento, con giorno e ora, chi (cliente o salone), e cosa è successo detto in italiano, non in nomi di colonne. Componi le frasi per tutti i gesti della tabella sopra. Due casi da comporre per intero:

- **una richiesta nuova** con un giro di alternative: inviata → il salone propone 2 alternative → il cliente ne sceglie una → il salone conferma. Le alternative proposte devono leggersi anche dopo la conferma: è il dato che oggi si perde;
- **una richiesta vecchia** con la sola fotografia del 15/12: come si legge che la storia comincia lì.

### 4. Dal cane alle sue richieste

Davide interroga spesso partendo da un cliente. Di' se la scheda del cane (`ClientDetail.jsx`) deve mostrare le sue richieste o portare all'archivio già filtrato, oppure perché non serve. Se lo componi, basta il punto d'ingresso, non la scheda intera.

### 5. A 375px e su schermo largo

Il gestionale si usa al banco, al telefono e su schermo largo. Componi l'archivio e la storia a 375px e a 1365px.

## Cosa non è in questo incarico

- **La nota scritta a mano dal salone** e **l'esito dopo WhatsApp** (sezione 12, «orientamento di Luigi»): Davide non li ha nominati. Restano fuori. Se componendo ti sembra che la cronologia senza di essi non regga, dichiaralo in «Cosa non torna».
- **L'app del cliente**: il cliente non legge il registro.
- **I gesti sulle richieste aperte** (conferma, proponi alternative, rifiuta) e il passaggio a WhatsApp: restano come sono.
- **Il registro degli appuntamenti** (`appointment_events`, `GH-113`).

## Invarianti

- **Il conteggio e ciò che si vede devono coincidere.** I numeri in cima alla pagina («Da gestire», «Da prenotare», «In attesa persona») e il contatore delle richieste nel menu (`StaffRequestAlerts.jsx`, che conta `counts.actionable`) **contano solo le richieste da gestire**, mai l'archivio. Se l'archivio ha numeri suoi, devono essere chiaramente suoi.
- **Nessuna attribuzione alle persone del salone.** Il registro dice «il salone», e così la tavola.
- **Solo i token del design system «Grooming Hub»** (https://claude.ai/artifact/Q1XXHLBwnSL6Yn1SJGfBuV; copia in `Prototipo/DS-consegna/`). Nessun colore nuovo, mai un esadecimale: sempre `var(--nome)`. Spazi, corpi e pesi in px nell'handoff.
- **Bersagli di tocco** almeno 44px.
- **Dati inventati** e riconoscibili: nessun nome di cliente o cane vero.

## Che cosa non ho misurato

- **Come si presenta la pagina «Richieste» oggi**: ho letto il codice, non l'ho vista. Il gestionale usa i componenti di `StaffKit.jsx` e lo stile `gh15-staff.css`.
- **Quante richieste arriveranno**: 11 in tre mesi, ma l'app cliente è aperta da poco.
- **Il registro con un evento vero di un cliente**: alle 05:55 contiene solo le 11 fotografie. Le prove con eventi veri le ha fatte Codex sul demo (`docs/consegne/GH-119-le-richieste-hanno-una-storia-esito.md`, prove A–D).

## Controprove

Dichiara nell'handoff. **Testi esatti e misure.**

- **Le frasi della cronologia**, una per ogni gesto della tabella, scritte per intero, con un esempio di dati inventati.
- **La matrice degli stati dell'archivio**: nessuna richiesta chiusa · alcune · ricerca senza risultati · filtro per esito · filtro per periodo · richiesta con la sola fotografia · richiesta il cui cane è stato eliminato.
- **I conteggi**: dove compare ciascun numero e che cosa conta, per verificare l'invariante.
- **Che cosa chiede al codice**: per ogni testo e ogni filtro, da quale dato si ricava. Se un filtro chiede un dato che le richieste non hanno, dichiaralo.
- **Le misure** a 375px e 1365px, prese sul rendering.
- **L'elenco dei token usati.**
- **Le cinque domande del canone** (§3), sull'intreccio fra richieste aperte e archivio: in particolare la 2 (due numeri che erano lo stesso possono separarsi?) e la 5 (uscendo dall'archivio per aprire un cane, si perde la ricerca?).

## Consegna

In `~/Desktop/grooming-hub-web/Prototipo/CD-14-consegna/`:

- `CD-14-handoff.md`, con il collegamento alla tavola Design, le frasi, la matrice, le misure e una sezione **«Cosa non torna»**;
- i file della tavola, nella forma di `CD-13`;
- in testa all'handoff: versione e impronta MD5 del canone letto, il commit su cui hai misurato, e le impronte dei file qui sopra rimisurate da te.

La regia copia la consegna in `docs/consegne/CD-14-consegna/` dopo la verifica.

## Chiusura

Di' «consegnato» a Luigi con il nome della cartella. La domanda a cui l'handoff risponde è **«cosa non ti torna?»**, non «è finito?».
