# CD-14 · Handoff — l'archivio delle richieste

**Da:** chat UI (chi compone) · **A:** regia / Codex · **Data:** 15 dicembre 2026
**Esito:** composizione, non codice. Nessun file del repository è stato modificato.
**Tavola Design:** «CD-14 · L'archivio delle richieste» — https://claude.ai/artifact/79ayeoSieFmd9QGYYjXDep (privata, versione `1797311562-6c21`).

**Base letta**

| Che cosa | Valore |
|---|---|
| incarico `CD-14-l-archivio-delle-richieste.md` | MD5 `444c3957d64c727f9c2c214261ffe466` — coincide |
| canone | versione **1.3**, MD5 `be5f2d64efa553ec5d34a194c71418b6` |
| commit su cui ho misurato | **`c468092`**, ramo `main` — **non `05a8005`** come scritto nell'incarico. I sei file elencati hanno le stesse impronte, quindi l'ho trattato come una differenza da dichiarare, non come una condizione di arresto |

Impronte rimisurate da me il 15/12 alle 06:00: **sei su sei coincidono**.

| File | MD5 |
|---|---|
| `src/apps/staff/pages/CustomerRequests.jsx` | `3264c5545e4a44f63dfad62778387fd6` |
| `src/apps/staff/lib/database.js` | `237402102a427d21fa34afafa385fcc0` |
| `src/apps/staff/components/StaffRequestAlerts.jsx` | `ab194581341c583e080a45c9bcc4582b` |
| `src/apps/staff/styles/gh15-staff.css` | `2688b83916f4e9467b3c96053dade9fb` |
| `src/apps/staff/pages/ClientDetail.jsx` | `180b58d9de1e4bb9ce7caad5f9158945` |
| `supabase/migrations/20261214092701_gh119_appointment_request_events.sql` | `1fe86fdfd384d5bb94fafc5456760a4f` |

Ho letto anche, fuori elenco e in sola lettura, `components/StaffKit.jsx` (Hero, Panel, StatStrip) e tre migrazioni precedenti per sapere cosa cambia nei gesti: `20260918_gh96_withdraw_pending_request.sql` (gli stati ammessi), `20260913_gh91_decline_carries_a_date.sql` (proposta e rifiuto delle alternative), `20260913_gh89_alternatives_with_time.sql`.

---

## 1 · I file

| File | Che cosa contiene |
|---|---|
| `CD-14-handoff.md` | questo documento |
| `project/Main.dc.html` | 375 · la pagina «Richieste», vista **Da gestire**, con il selettore delle due viste |
| `project/Archivio.dc.html` | 375 · vista **Archivio**: filtri, conteggio, prime 6 di 8 richieste chiuse |
| `project/Storia-nuova.dc.html` | 375 · storia di una richiesta nuova: inviata → 2 alternative → scelta → confermata |
| `project/Storia-vecchia.dc.html` | 375 · storia di una richiesta di prima del registro: solo la fotografia |
| `project/Frasi.dc.html` | 375 · le frasi della cronologia, una per gesto, rese |
| `project/Stati.dc.html` | 375 · la matrice dei sette stati dell'archivio |
| `project/Scheda-cane.dc.html` | 375 · il punto d'ingresso dalla scheda del cane, e dove porta |
| `project/Largo.dc.html` | 1365 · archivio e storia affiancati |
| `project/canvas.json`, `project/ds/groominghub/` | indice della tela e copia del design system (`tokens.json` sha256 `c1754de34f3ff396…`) |
| `misure/` | `genera.py`, `misura.py`, `misure-tavole.json` (tutti i numeri del §6), le catture delle otto tavole |

**Dati inventati.** Cani: Pixel, Fiocco, Zeta, Bit, Lampo, Nuvola. Proprietari: Luca Prova, Marta Esempio, Sara Campione, Ugo Fittizio, Anna Modello. Telefoni `333 000 01xx`. «Fiocco» viene dall'esempio dell'incarico. **La scena è mercoledì 20 gennaio 2027**: serve perché ci siano richieste nuove con una storia completa, cosa che il 15/12 alle 06:00 non esiste ancora.

---

## 2 · La proposta, in cinque risposte

1. **Ritrovarle: una pagina, due viste.** In cima alla pagina «Richieste», sotto la testata, un selettore a due voci: **«Da gestire»** (aperta di default, con il suo numero) e **«Archivio»**. «Da gestire» è la pagina di oggi, identica: numeri, richieste aperte, ritirate degli ultimi 5 giorni. L'archivio non sta sotto, quindi non spinge giù niente: occupa lo stesso posto quando lo si sceglie. Il selettore costa 52px sopra i numeri.
2. **Interrogarle: due filtri in vista, uno a menu.** Sempre in vista, a tutte le larghezze: la **ricerca per cane o proprietario** (il modo in cui Davide interroga più spesso) e l'**esito** come quattro pulsanti (Tutte · Confermate · Rifiutate · Ritirate: sono pochi, e si leggono tutti senza aprire niente). Il **periodo** è un menu a tendina (Tutto il periodo · Ultimi 30 giorni · Ultimi 3 mesi · un mese per voce), perché ha troppe scelte per stare in vista e si usa meno. Un filtro acceso si vede: bordo 2px e fondo `--gh-tint`, anche il menu. Ordine fisso: dalla più recente.
3. **Leggerne la storia.** Toccando una richiesta si apre la sua storia: intestazione (esito, cane, proprietario e telefono, indicazione, data chiesta, appuntamento se c'è), poi la **cronologia**, una riga per evento: chi (Cliente · Salone · Sistema), giorno, ora, una frase in italiano. **Le alternative proposte restano scritte sotto l'evento che le ha proposte**, anche dopo la conferma. Le richieste di prima del registro hanno un riquadro **«Prima del registro»** con le sole date note, e una riga del sistema che dice dove comincia la storia.
4. **Dal cane alle sue richieste: un punto d'ingresso, non una sezione.** Nel riquadro «Prossimo appuntamento» della scheda del cane, sotto le richieste aperte che ci sono già, una riga **«Storico delle richieste»** con «2 richieste chiuse · l'ultima confermata il 18/12». Il tocco apre l'Archivio filtrato **su quella scheda** (per `pet_id`, non per nome), con un'etichetta «Solo Pixel · Luca Prova» e il pulsante «Togli». La scheda resta com'è; le richieste non si duplicano nella scheda.
5. **375 e 1365.** A 375 l'archivio è un elenco e la storia è una schermata a sé, con «‹ Archivio» per tornare. A 1365 la storia si apre **accanto** all'elenco (colonna di 480px), e la richiesta aperta è evidenziata nell'elenco.

---

## 3 · Le frasi della cronologia

Ogni riga: **{Chi} · {giorno} · {ora}**, poi la frase. Chi: `customer` → «Cliente», `staff` → «Salone», `system` → «Sistema». Mai una persona. Date: giorno in cifre e mese abbreviato («18 dic»), ora «09:12». Tavola `Frasi`.

| # | Gesto | Frase, scritta per intero, con dati inventati |
|---|---|---|
| 1 | richiesta inviata | «Richiesta inviata per venerdì 15 gennaio, mattina (9–13) · Bagno. Ha lasciato una nota sul manto.» — senza fascia: «Richiesta inviata per martedì 5 gennaio · Taglio.» — senza nota: la seconda frase non c'è |
| 2 | alternative proposte (primo giro) | «Il salone ha proposto due alternative:» + una riga per alternativa: «sabato 16 gennaio alle 09:30» · «lunedì 18 gennaio alle 15:00» |
| 2b | alternative proposte (giro 2 o oltre) | «Il salone ha proposto altre tre alternative (giro 2):» + le righe |
| 3 | il cliente sceglie | «Il cliente ha scelto la seconda: martedì 19 gennaio alle 16:00.» («la prima», «la seconda», «la terza», contate nell'ordine in cui il salone le ha proposte) |
| 4 | il cliente le rifiuta, con nuova data | «Il cliente ha rifiutato le alternative e ha indicato un'altra data: martedì 19 gennaio, pomeriggio (13–19).» |
| 4b | il cliente le rifiuta, senza data | «Il cliente ha rifiutato le alternative, senza indicare un'altra data.» |
| 5 | richiesta confermata | «Il salone ha confermato la richiesta: appuntamento martedì 19 gennaio alle 16:00.» |
| 6 | richiesta rifiutata | «Il salone ha rifiutato la richiesta.» |
| 7 | richiesta ritirata | «Il cliente ha ritirato la richiesta.» |
| 8 | richiesta eliminata | «La scheda di Lampo è stata eliminata, e la richiesta con lei. Questa storia resta.» — chi: «Salone» o «Sistema», come dice il registro |
| 9 | fotografia del 15/12 | «Inizio del registro. La richiesta in quel momento era confermata, con appuntamento sabato 7 novembre alle 10:00.» (oppure «… era rifiutata.» / «… era ritirata.») + se nella fotografia ci sono alternative: «Alternative proposte per ultime: giovedì 10 dicembre alle 15:00 · venerdì 11 dicembre alle 16:30» |
| 10 | aggiornamento non riconosciuto | «Il salone ha aggiornato la richiesta.» — rete di sicurezza per un `UPDATE` che non corrisponde a nessun gesto qui sopra |

Fasce nelle frasi: «mattina (9–13)», «pomeriggio (13–19)», «mattina o pomeriggio» per `flexible`, niente se la fascia manca. È la forma minuscola proposta in `CD-13` §3 per le frasi.

**Il riquadro «Prima del registro»** (solo richieste con `SNAPSHOT`): titolo «Prima del registro», poi «Il registro delle richieste è attivo dal 15 dicembre 2026. Di questa richiesta conosciamo solo queste date, non i passaggi in mezzo.», poi un elenco di date, ciascuna solo se c'è: «Arrivata», «Ultima risposta del salone», «Ultima risposta del cliente», «Ritirata».

---

## 4 · I testi dell'archivio

| Dove | Testo |
|---|---|
| selettore | «Da gestire» + numero · «Archivio» (senza numero) |
| ricerca | segnaposto «Cerca cane o proprietario» |
| esito | «Tutte» · «Confermate» · «Rifiutate» · «Ritirate» |
| periodo | etichetta «Periodo» + valore: «Tutto il periodo» · «Ultimi 30 giorni» · «Ultimi 3 mesi» · «dicembre 2026» … |
| conteggio | «**8** richieste chiuse, dalla più recente» · «**2** richieste ritirate, dalla più recente» · «**2** richieste chiuse · dicembre 2026, dalla più recente» · «**2** richieste chiuse per «Pixel», dalla più recente» · «**2** richieste chiuse di Pixel, dalla più recente» (filtro dalla scheda). Al singolare: «1 richiesta chiusa» ecc. |
| riga, etichetta | «Confermata» · «Rifiutata» · «Ritirata» · «Scheda eliminata» |
| riga, data | «chiusa il 18/12» · «eliminata il 07/01» · aggiunta «· storia dal 15/12» per le richieste di prima del registro |
| riga, corpo | nome del cane · «Luca Prova · Bagno» (o «Proprietario non più disponibile · Taglio») · «Chiesta per mar 22 dic, mattina» · se confermata: «Appuntamento gio 24 dic alle 15:00» |
| altre | «Mostra le altre 2» · «Apri la scheda di Pixel» · «La scheda di Lampo non esiste più: da qui non si apre.» |
| vuoto, archivio | «Ancora nessuna richiesta chiusa» / «Quando il salone conferma o rifiuta una richiesta, o il cliente la ritira, la ritrovi qui con la sua storia.» |
| vuoto, ricerca | «Nessuna richiesta per «Fiocco» a novembre 2026» / «Il filtro sul periodo guarda il giorno in cui la richiesta è arrivata.» / pulsante «Togli i filtri» |
| scheda del cane | «Storico delle richieste» / «2 richieste chiuse · l'ultima confermata il 18/12» · etichetta del filtro «Solo **Pixel** · Luca Prova» + «Togli» |

---

## 5 · La matrice degli stati dell'archivio

Tavola `Stati`, a 375.

| # | Stato | Che cosa si vede |
|---|---|---|
| 1 | nessuna richiesta chiusa | filtri in vista, riquadro vuoto «Ancora nessuna richiesta chiusa…» e nessun conteggio |
| 2 | alcune | conteggio «8 richieste chiuse», righe dalla più recente, «Mostra le altre 6» |
| 3 | ricerca senza risultati | ricerca «Fiocco» + periodo «novembre 2026» acceso; riquadro «Nessuna richiesta per «Fiocco» a novembre 2026», pulsante «Togli i filtri» |
| 4 | filtro per esito | «Ritirate» acceso; «2 richieste ritirate» |
| 5 | filtro per periodo | menu «dicembre 2026» acceso; «2 richieste chiuse · dicembre 2026» |
| 6 | richiesta con la sola fotografia | riga con «· storia dal 15/12»; la storia nella tavola `Storia-vecchia` |
| 7 | cane eliminato | riga «Scheda eliminata», «Proprietario non più disponibile»; storia senza telefono e senza pulsante verso la scheda |

---

## 6 · Le misure — prese sul rendering

Rese in Chrome senza interfaccia dai file consegnati, con **Inter** e con **Roboto**; i numeri sono uguali nei due caratteri salvo dove indicato. Nessun elemento esce dalla tavola in nessuna delle sedici rese.

### 375

| Elemento | Misura |
|---|---|
| margine di pagina | 13 (come `gh-page-shell` sotto 640) · contenuto largo **349** |
| selettore delle viste | alto 52 (bordo 1 + padding 3 + voci da **44** + 3 + 1) |
| blocco dei filtri | **148**: ricerca 44 · gap 8 · esiti 44 · gap 8 · periodo 44 |
| pulsanti di esito | su **una riga**: 58 · 95,7 · 75,58 · 67,91 in Inter (315 su 349), 56,33 · 89,75 · 71,94 · 65,27 in Roboto (301) |
| riga dell'archivio | larga 349; alta **112,33** (tre righe di testo) o **132,42** (con la riga dell'appuntamento, o con «storia dal 15/12» che va a capo) |
| storia, richiesta nuova | **661** dall'«‹ Archivio» al pulsante; eventi alti 69,78 · 94,63 · 69,78 · 69,78 |
| storia, richiesta vecchia | **635** in Inter, **617** in Roboto; il solo evento è alto 130,31 / 111,47 (la riga delle alternative va a capo diversamente) |
| bersaglio più piccolo | **44**, in tutte le tavole (il più stretto: «Togli», 59,72 × 44) |

### 1365

| Elemento | Misura |
|---|---|
| contenuto | 1180 centrato, padding 20 → **1140** |
| selettore | largo 360 |
| filtri | **una riga alta 44**: ricerca (base 320, cresce) · esiti (315 Inter / 301 Roboto) · periodo **210** |
| colonne | elenco **640** · gap 20 · storia **480** (434 di contenuto) |
| riga dell'elenco | 640 × 112,33 / 132,42 |
| storia aperta | alta 541,75 (Inter) / 524,25 (Roboto); i quadri informativi su tre colonne |

---

## 7 · I conteggi — dove compare ciascun numero

| Dove | Che cosa conta | Da quale dato |
|---|---|---|
| **«Da gestire»**, nel selettore | richieste da gestire | `counts.actionable` — lo stesso numero della prima casella qui sotto e del contatore nel menu |
| caselle in cima, vista Da gestire | «Da gestire», «Da prenotare», «In attesa» (oggi «In attesa persona», vedi §11.5) | invariati i numeri: `summarizePendingAppointmentRequests(openRequests)` |
| contatore delle richieste nel menu (`StaffRequestAlerts`) | richieste da gestire | invariato: `counts.actionable` |
| **conteggio dei risultati**, vista Archivio | le righe che corrispondono ai filtri accesi, **tutte**, anche quelle dietro «Mostra le altre N» | archivio filtrato (vedi §8) |
| «Mostra le altre N» | risultati meno righe mostrate | idem |
| «Storico delle richieste», scheda del cane | richieste chiuse di quella scheda | archivio filtrato per `pet_id` |

L'archivio **non ha numeri in cima** e nessuno dei suoi numeri entra nel selettore, nelle caselle o nel menu. Il conteggio dei risultati è scritto come frase, «8 richieste chiuse», mai come cifra isolata accanto alle caselle.

---

## 8 · Che cosa chiede al codice

Niente di questo è esecutivo: lo diventa con un incarico `GH-`.

**La fonte dell'archivio è il registro, non la tabella delle richieste.** Una richiesta eliminata (stato 7) non esiste più in `appointment_requests`: esiste solo in `appointment_request_events`. Quindi l'archivio è **l'ultimo evento di ogni `request_id`** nel registro del salone, unito alla richiesta se esiste ancora. Il registro ha già un indice su `(tenant_id, occurred_at desc)` e uno su `(request_id, id)`.

| Testo o filtro | Da quale dato |
|---|---|
| è «chiusa» | ultimo stato `approved`, `rejected` o `withdrawn`, oppure ultimo evento `DELETE` |
| etichetta di esito | `after_state.status` dell'ultimo evento; `DELETE` → «Scheda eliminata» |
| «chiusa il» | richiesta nuova: `occurred_at` dell'evento che l'ha chiusa. Richiesta vecchia: dalla fotografia, `withdrawn_at` se ritirata, `staff_responded_at` se confermata o rifiutata. **Non** l'ora della fotografia, che è uguale per tutte e undici |
| nome del cane | `pets.name` se la scheda esiste, altrimenti `pet_name` del registro |
| proprietario e telefono | dalla richiesta: `pet.customer`. **Il registro non li ha**: a scheda eliminata non si possono mostrare |
| indicazione | `service_id` (nello stato) → `services.name` |
| «Chiesta per» | `desired_date` + `time_preference` dell'ultimo stato |
| «Appuntamento …» | richiesta → `appointment` (`scheduled_at`). Vedi «Cosa non torna», 4 |
| **ricerca, cane** | `pets.name`, oppure `pet_name` del registro |
| **ricerca, proprietario** | `customers.first_name`, `last_name` — solo se la richiesta esiste ancora |
| **filtro esito** | come l'etichetta. «Tutte» comprende le eliminate; i tre esiti no |
| **filtro periodo** | il **giorno d'arrivo**: `appointment_requests.created_at`, oppure `occurred_at` dell'evento `INSERT`. Una richiesta eliminata e vecchia non ha nessuno dei due (vedi «Cosa non torna», 2) |
| **filtro dalla scheda** | `pet_id` |
| ordine | «chiusa il», dalla più recente |
| frasi della cronologia | confronto `before_state` → `after_state` di ogni evento, con le regole sotto |
| «Ha lasciato una nota sul manto» | `has_coat_notes` dell'evento `INSERT` |
| righe delle alternative | `after_state.proposed_alternatives` dell'evento di proposta |
| «la prima / la seconda» | posizione di `chosen_date` + `chosen_time` dentro `before_state.proposed_alternatives` |
| «(giro 2)» | `after_state.alternatives_round` |
| «Prima del registro» | `created_at` (dalla richiesta), `staff_responded_at`, `customer_responded_at`, `withdrawn_at` (dalla fotografia) |
| stato del filtro tra le schermate | nell'indirizzo: `?vista=archivio&q=…&esito=…&periodo=…&cane=…&aperta=…` |

**Come si riconosce il gesto dal confronto prima → dopo** (dal codice di `GH-89`, `GH-91`, `GH-96`):

| Gesto | Regola |
|---|---|
| inviata | `action = INSERT` |
| alternative proposte | `alternatives_round` cresce |
| il cliente sceglie | `customer_response` diventa `accepted` |
| il cliente rifiuta | `customer_response` diventa `declined`; se `desired_date` cambia, «ha indicato un'altra data» |
| confermata · rifiutata · ritirata | `status` diventa `approved` · `rejected` · `withdrawn` |
| eliminata | `action = DELETE` |
| fotografia | `action = SNAPSHOT` |
| altro | nessuna delle regole sopra |

---

## 9 · I token usati

| Variabile | Dove |
|---|---|
| `--color-text-primary` | testo, etichette di esito, riga dell'appuntamento |
| `--color-text-secondary` | testo secondario, segnaposto della ricerca, icone |
| `--color-surface-main` | fondo della pagina, dei riquadri, dei controlli |
| `--color-surface-muted` | fondo delle etichette «Rifiutata», «Ritirata», «Scheda eliminata» |
| `--color-surface-soft` | fondo del riquadro «Prima del registro» |
| `--color-success-bg` | fondo dell'etichetta «Confermata» |
| `--color-warning-bg`, `--color-warning-text` | numero accanto a «Da gestire»; etichetta «Da rispondere» nella vista di contesto |
| `--color-primary-hover` | bordo di vista, esito, periodo e riga scelti; pallino «Salone»; «Grooming Hub» in testata |
| `--color-secondary` | pallino «Cliente» |
| `--gh-tint` | fondo di ciò che è scelto o acceso |
| `--gh-border-60`, `--gh-border-35`, `--color-border` | bordi e filetti |
| `--color-success-text` | solo nella vista di contesto (etichetta «Da prenotare», com'è oggi) |
| `--font-sans`, `--font-serif` | testo; nomi dei cani e titoli |

Nei `.dc.html` non c'è nessun esadecimale e nessun `rgb()`. Raggi in px, ripresi da `gh15-staff.css` perché il design system non li ha: pannelli **20**, righe **16**, pulsanti e campi **14** e **12**, etichette **5**; pillole `999px`.

**Contrasti**, calcolati dagli esadecimali del design system:

| Coppia | Rapporto |
|---|---:|
| `--color-text-primary` su `--color-surface-muted` (etichette neutre) | 10,79 |
| `--color-text-primary` su `--color-success-bg` («Confermata») | oltre 12 |
| `--color-warning-text` su `--color-warning-bg` (numero di «Da gestire») | 4,60 |
| `--color-text-secondary` su `--color-surface-main` | 4,43 |
| `--color-text-secondary` su `--color-surface-soft` | 4,06 |
| `--color-primary-hover` su `--color-surface-main` (bordo di ciò che è scelto) | 3,81 |

---

## 10 · Le cinque domande del canone

1. **Il verbo mantiene la promessa?** «Archivio» promette tutte le richieste chiuse: le mantiene solo se legge dal registro, perché le eliminate non sono più nella tabella (§8). «Apri la scheda di Pixel» si porta a termine solo se la scheda esiste: per le eliminate il pulsante non c'è. «Togli i filtri» toglie tutto, compreso il filtro per scheda.
2. **Due numeri che erano lo stesso possono separarsi?** Sì, due volte.
   - Oggi le ritirate degli ultimi 5 giorni stanno nella pagina insieme alle aperte; con l'archivio una ritirata di ieri è **in tutte e due le viste**. Il conteggio «Da gestire» non la conta, il conteggio dell'archivio sì. Coerente, ma la stessa richiesta compare due volte (Cosa non torna, 6).
   - Il registro è riempito «a buon fine» (`exception when others … raise warning`): se una scrittura del registro fallisce, la richiesta cambia stato e l'archivio no. Allora l'archivio può contare una richiesta come «in attesa» e la pagina come chiusa (Cosa non torna, 1).
3. **Le due sorgenti sono d'accordo?** L'archivio legge il registro, la vista Da gestire la tabella. Sono d'accordo finché ogni cambio di stato passa dal trigger. La fotografia del 15/12 dice lo stato di allora; quello che è successo **tra** la fotografia e il primo evento vero è comunque registrato, perché il trigger è attivo dallo stesso atto.
4. **Ciò che si offre si può ancora fare?** «Apri la scheda» per un cane eliminato: tolto. «Cerca proprietario» per una richiesta eliminata: non la trova, perché il nome del proprietario non c'è più, e il riquadro vuoto lo direbbe in modo fuorviante (Cosa non torna, 3). Il periodo su una richiesta vecchia ed eliminata: nessuna data d'arrivo.
5. **Uscendo dall'archivio per aprire un cane, si perde la ricerca?** No, se il codice tiene i filtri e la richiesta aperta nell'indirizzo (§8, ultima riga): «indietro» dal browser o «‹ Archivio» riportano alla stessa lista, alla stessa richiesta. Se i filtri restano solo nello stato del componente, sì: si perde tutto. È la richiesta più importante al codice di questo incarico.

---

## 11 · Scostamenti dal gestionale di oggi

1. **Bersagli a 44 anche a 1365.** Oggi sopra i 640px pulsanti e campi sono alti 38 (`--gh-control-height`) e le pillole 32. L'invariante chiede 44: l'ho applicato a tutte le larghezze, perché il gestionale si usa anche su schermi larghi touch, al banco.
2. **Filtro acceso:** bordo 2px `--color-primary-hover` su `--gh-tint` invece della pillola piena `--color-primary` con testo `#fbf6f3` di oggi, che fa 3,0:1 su testo da 12px. È la stessa forma della fascia scelta di `CD-13`.
3. **Etichetta «Confermata»:** testo `--color-text-primary` su `--color-success-bg`. La `StateTag` «success» di oggi usa `--color-success-text` e fa **3,43:1** a 10px. Le etichette neutre passano da `--color-text-secondary` (3,40:1) a `--color-text-primary`. Le etichette della vista Da gestire le ho lasciate com'erano, perché fuori da questo incarico.
4. **Pannelli su `--color-surface-main`.** Oggi i pannelli del gestionale sono `#fff`, che non è un token. Su una pagina anch'essa `--color-surface-main` restano distinti solo dal bordo.
5. **Le caselle in cima, su una riga sola** (richiesta di Luigi del 15/12, dopo la prima consegna). A 375 le etichette andavano a capo e i numeri finivano ad altezze diverse. Ora: «In attesa persona» diventa **«In attesa»**, scelta di Luigi (misura 60,3 in Inter, 57,3 in Roboto); spaziatura delle lettere **0,12em** invece di 0,19em; padding delle caselle **10** ai lati invece di 13; etichette `white-space: nowrap`. Misurato sul rendering: caselle larghe 115,67, spazio utile 95,67; «Da prenotare», la più larga, misura 86,52 in Inter e 82,2 in Roboto; tutte su una riga; i tre numeri hanno lo stesso bordo alto (217,69) e la stessa base (247,69); caselle alte 66,34. Il conteggio non cambia, cambia solo l'etichetta: «In attesa» conta `counts.waitingCustomer`, come prima.

---

## 12 · Cosa non torna

**1 · Il registro è riempito a buon fine.** Il trigger ingoia gli errori («a request write must still succeed»). È giusto per non bloccare il salone, ma un archivio costruito sul registro può mancare un passaggio senza che nessuno lo sappia. Serve almeno un controllo che confronti lo stato della tabella con l'ultimo stato del registro: è il «conteggio e ciò che si vede devono coincidere» spostato nel tempo.

**2 · Il periodo non ha una data per tutte.** Ho scelto il **giorno d'arrivo** («quando me l'hanno chiesto»), ma Davide potrebbe intendere il giorno dell'appuntamento o della chiusura. Non lo so: è una domanda per lui. In più, una richiesta di prima del registro e poi eliminata non ha nessuna data d'arrivo: la fotografia non contiene `created_at`. Oggi sono zero casi, e potranno essere al massimo undici.

**3 · Del proprietario, a scheda eliminata, non resta niente.** Il registro tiene il nome del cane e basta. Una ricerca per proprietario non troverà mai le sue richieste eliminate, e il riquadro vuoto direbbe «nessuna richiesta» quando invece ci sono. Aggiungere il nome del proprietario al registro è una decisione sui dati personali che non spetta a me: lo segnalo, perché è il caso in cui l'archivio mente.

**4 · L'appuntamento mostrato è quello di oggi, non quello confermato.** Il registro salva `appointment_id`, non data e ora. Se il salone sposta o cancella l'appuntamento dopo la conferma, la frase «Il salone ha confermato: appuntamento giovedì 24 dicembre alle 15:00» cambierebbe con lui, oppure si svuoterebbe. Quando il cliente aveva scelto un'alternativa, `chosen_date`/`chosen_time` nello stato tengono la data giusta; quando il salone conferma direttamente con un'ora sua, quella data nel registro non c'è.

**5 · L'incarico dice che le alternative di prima del 15/12 sono perse; la fotografia ne contiene una parte.** `SNAPSHOT` registra `proposed_alternatives` com'erano quel giorno, cioè le **ultime** proposte. Le ho mostrate come «Alternative proposte per ultime». I giri precedenti sono davvero persi. Se la fotografia di una richiesta confermata avesse le alternative svuotate dalla conferma, non lo so: non ho letto la funzione di conferma.

**6 · Le ritirate recenti stanno in due posti.** Ho lasciato le «Ritirate negli ultimi 5 giorni» nella vista Da gestire, com'è oggi: avvisano il salone di un ritiro. Ora le stesse richieste sono anche nell'archivio. Toglierle dalla vista Da gestire è possibile, ma è una scelta sul gesto del banco, non sull'archivio: la lascio alla regia.

**7 · Le note e l'età non ci sono, ed è una perdita visibile.** La cronologia dice «Ha lasciato una nota sul manto» e non può dire quale, per scelta del registro. Finché la richiesta esiste, la nota sta nella richiesta: la storia potrebbe mostrarla in testa. Non l'ho fatto, perché l'archivio è anche fatto di richieste che non esistono più, e mostrarla solo a volte confonderebbe. La cronologia regge anche senza la nota scritta a mano dal salone e senza l'esito dopo WhatsApp: le conferme passano tutte dal gestionale. Non regge una conferma fatta solo a voce o su WhatsApp e mai registrata, ma quella non è una richiesta chiusa: resta aperta.

**8 · Il nome della persona che ha agito non c'è, ma il cliente è riconoscibile.** «Cliente» è sempre il proprietario della richiesta: dire «Il cliente» invece del suo nome è una scelta di tono, non di riservatezza. «Salone» resta anonimo come vuole la decisione del 28/8.

**9 · «Aggiornata» senza un gesto.** Un `UPDATE` che cambia solo campi che non ho mappato (per esempio un `staff_responded_at` riscritto) diventa «Il salone ha aggiornato la richiesta.». Non so se nel prodotto accada: con il registro attivo da poche ore, non c'è un solo evento vero da guardare.

**10 · La scena è nel futuro.** Le tavole sono datate 20 gennaio 2027 perché il 15/12 il registro ha solo le 11 fotografie. Le misure non cambiano; le date sì.

**11 · Tanti risultati.** Con centinaia di richieste l'anno, «Mostra le altre N» e il conteggio vanno calcolati sul server. L'elenco caricato tutto e filtrato in pagina non regge: è una richiesta al codice, non una scelta di composizione.

**12 · La pagina oggi non l'ho vista.** Testata, caselle e pannelli sono ricostruiti dal CSS, non osservati. In particolare a 375 l'etichetta «Da prenotare» della casella va a capo su due righe: credo succeda anche oggi, ma non l'ho verificato.

**13 · Il commit non coincide.** Ho misurato su `c468092`, non su `05a8005`. I sei file sono identici; se tra i due commit è cambiato altro che l'archivio tocca, non lo so.

---

## Verifiche

- Otto tavole rese in Inter e in Roboto: nessun elemento esce, il bersaglio più piccolo è 44, i pulsanti di esito stanno su una riga a 375 in entrambi i caratteri.
- Nei `.dc.html` nessun esadecimale, nessun `rgb()`.
- Il conteggio di ogni tavola coincide con le righe mostrate più quelle dietro «Mostra le altre N». Prima stesura: nella matrice, lo stato «Alcune» diceva 8 e ne mostrava 2 senza il pulsante. Corretto.
- Prima stesura: l'etichetta «Confermata» e la riga dell'appuntamento erano in `--color-success-text` (3,43 e 3,75:1). Corrette in `--color-text-primary`, rimisurate.
- Prima stesura: dalla scheda del cane il filtro era una ricerca testuale «Pixel», che avrebbe preso anche un altro cane con lo stesso nome. Cambiato in filtro per scheda.
- I file in `project/` di questa cartella hanno lo stesso sha256 di quelli della tela.


**Nota sull'etichetta «In attesa».** Tutte le richieste aperte sono in attesa di qualcosa; questa casella conta solo quelle in attesa del cliente (`waitingCustomer`). La scelta è di Luigi; la segnalo perché il senso ora sta nel contesto, non nella parola.
