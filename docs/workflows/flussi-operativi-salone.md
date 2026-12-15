# Flussi operativi — Grooming Hub

Documento partecipato di descrizione dei flussi di lavoro reali del salone, scritto a quattro mani con Davide e Roby. Non è una specifica tecnica: è il racconto di come funziona davvero il quotidiano, raccolto per orientare le scelte di prodotto dell'app.

Lo riempiamo insieme, prendendoci il tempo necessario. Le sezioni si affrontano nell'ordine che ci viene comodo — alcune potrebbero essere ovvie, altre richiedere una chiacchierata più lunga.

---

## Sintesi delle osservazioni emerse

Dai contributi di Davide e Roby (aprile 2026, due round) emergono nove osservazioni che orientano le scelte di prodotto:

**1. Il salone come luogo di accoglienza, non come fornitore di servizi.** L'app customer non deve sentirsi transazionale. Il prodotto digitale deve riflettere la qualità relazionale del salone offline.

**2. Due fasi distinte: raccolta dati e registrazione formale.** Le informazioni sui clienti nuovi vengono raccolte (al telefono, prima dell'arrivo), ma l'inserimento nel gestionale avviene solo quando il cane è fisicamente presente in sede. Conferma la decisione: il customer non può creare anagrafiche pet autonomamente.

**3. La fotografia ha funzione operativa.** Serve per riconoscere il pet, documentare condizioni speciali, gestire situazioni complesse. È parte della cartella clinica del pet, non un elemento decorativo.

**4. Il listino è strutturato in due pacchetti.** Bagno e Toelettatura Completa. Niente menù modulare. La pagina di prenotazione customer sarà semplice.

**5. Il momento del ritiro è uno spazio di consulenza.** Davide e Roby condividono osservazioni sul comportamento del pet. Le criticità o i comportamenti inadeguati vengono registrati direttamente nell'app — distinguiamo quindi tra "consigli al cliente" (potenzialmente condivisibili) e "note operative interne" (riservate allo staff).

**6. La visione a tre anni è di posizionamento culturale, non di scaling.** Eccellenza territoriale, punto di aggregazione, missione di sensibilizzazione. Il SaaS futuro dovrà attirare saloni con vocazione affine.

**7. Visita = singolo appuntamento.** Definizione netta. Ogni venuta del pet è una visita, con i suoi servizi e il suo ritiro. La scheda visita corrisponde a un evento puntuale.

**8. Due flussi di prenotazione distinti.** Cliente nuovo: mai prenotazione diretta, sempre telefonata di accoglienza. Cliente storico: prenotazione possibile via app, con almeno una settimana di anticipo. L'app deve riflettere questa biforcazione.

**9. WhatsApp è il canale primario, anche audio.** Le comunicazioni sono ricche, conversazionali, non transazionali. Il prodotto digitale deve dialogare con questa pratica, non sostituirla. Possibili integrazioni con WhatsApp invece di sistemi di chat propri.

**Nota di contesto (Luigi, aprile 2026):** Davide e Roby sono entrambi laureati in Scienze Naturali. La missione di sensibilizzazione alla tutela del mondo animale non è una posa comunicativa ma una scelta di vita radicata nella loro formazione. È un dato che orienta le scelte di prodotto: il salone non è "un negozio con missione" ma "una missione che si esprime attraverso un negozio".

---

## 1. Quando arriva un cliente nuovo

Il primo contatto con un cliente nuovo è il momento in cui si imposta tutta la relazione futura.

### Risposta di Davide e Roby (primo round, aprile 2026)

Il primo contatto con un nuovo cliente è fondamentale per stabilire un rapporto di fiducia reciproca. Accogliamo il cliente, presentandoci e spiegando come lavoriamo per garantire il massimo benessere dell'animale, offrendo un ambiente calmo, sicuro e privo di stress.

Ci facciamo raccontare la storia dell'animale, chiedendo età, carattere, abitudini in toelettatura ed eventuali allergie. Queste informazioni sono essenziali per garantire il massimo servizio.

Per mettere il cliente a proprio agio, offriamo un caffè e spieghiamo la gestione degli spazi. Per non distrarre o agitare il cane, suggeriamo di sostare all'esterno della zona di lavoro. Se invece il cliente preferisce non fermarsi in negozio, prendiamo i contatti telefonici per avvisarlo non appena l'animale sarà pronto.

La nostra clientela si costruisce principalmente grazie al passaparola, che rimane il nostro canale di riferimento, supportato da una crescente presenza sui social media.

Durante la chiamata conoscitiva, raccogliamo con cura tutte le informazioni necessarie riguardanti il proprietario, il cane e le specifiche esigenze per l'appuntamento. Successivamente procediamo all'inserimento dei dati nel nostro gestionale esclusivamente quando il cane è fisicamente presente in sede per la seduta di toelettatura.

### Punti aperti per ulteriori approfondimenti

Quando un cliente nuovo viene segnalato per passaparola, c'è un rito specifico — il cliente che lo segnala ne parla prima a Davide o Roby? Questo influenza la prima telefonata?

L'ambiente di accoglienza (il caffè, gli spazi, l'esterno della zona di lavoro) è qualcosa che vorreste fosse "raccontato" al cliente nuovo prima dell'arrivo, magari attraverso l'app o un messaggio? O fa parte della scoperta di persona?

---

## 2. Il pet entra in scheda

Il pet è il centro del lavoro del salone.

### Risposta di Davide e Roby (primo round, aprile 2026)

Scattiamo la foto al momento dell'arrivo, durante la toelettatura o nel caso in cui dovessero emergere complicazioni durante il servizio.

Utilizziamo queste immagini per il nostro gestionale interno, in modo da poter riconoscere subito il cane e documentare dettagli importanti. Questo ci permette di avere sempre sotto controllo informazioni utili, come eventuali difficoltà comportamentali o le condizioni specifiche del manto (ad esempio se il cane presenta un manto particolarmente annodato).

Il cliente non partecipa all'inserimento di queste informazioni.

### Risposta di Davide e Roby (terzo round parziale, maggio 2026)

**Sulla foto principale del pet nella scheda:** «quella che descrive meglio le condizioni del cane e la sua riconoscibilità all'atto dell'accoglienza».

**Sulla foto affettiva che il proprietario potrebbe caricare nella sua app cliente:** «non ci dà fastidio».

Conferma operativa: nella scheda gestionale staff la foto principale è quella *funzionale* scelta dallo staff al momento dell'accoglienza (riconoscibilità + condizioni), non una foto affettiva. La foto del cliente nell'app sua può coesistere senza creare conflitti col gestionale interno.

### Punti aperti per ulteriori approfondimenti

Esiste una distinzione tra "foto identificativa" del pet (la più rappresentativa, quella che serve a riconoscerlo) e "foto operativa" (quella che documenta una condizione specifica, come il manto annodato)? Il sistema attuale le distingue in qualche modo?

Quali campi della scheda pet sono critici da riempire al primo contatto, e quali invece si integrano nel tempo (microchip, peso preciso, abitudini)?

Esistono pet "difficili" — che non si lasciano fotografare, che mordono, che sono spaventati — che richiedono una procedura diversa? Come vengono gestiti?

Sull'app customer: vorreste che il cliente potesse personalizzare la "sua" foto del pet (quella affettiva, da home page) lasciando intoccata la foto operativa che usate voi? Oppure preferite che la foto sia una sola, gestita esclusivamente da voi?

---

## 3. La visita: cosa succede quel giorno

"Visita" nel vostro vocabolario è un concetto che vorremmo precisare.

### Risposta di Davide e Roby

**Primo round (parziale):** Al momento del ritiro, dedichiamo un momento per dare qualche consiglio utile e condividere le nostre osservazioni sul comportamento dell'animale durante la permanenza da noi.

**Secondo round:** La visita coincide con il singolo appuntamento. Al ritiro analizziamo il comportamento dell'animale e forniamo al cliente consigli o raccomandazioni specifiche. Qualora dovessero emergere criticità o comportamenti inadeguati, provvederemo a registrarli direttamente nell'applicazione.

### Punti aperti per ulteriori approfondimenti

Le criticità registrate nell'app sono visibili al cliente nella scheda della sua visita, oppure restano interne allo staff? Probabilmente vorremmo distinguere tra "consigli e raccomandazioni" (condivisibili col cliente, es. "il cane oggi era nervoso, consigliamo questa abitudine") e "note operative interne" (riservate allo staff, es. "padrone difficile da gestire, attenzione alle modalità").

Esistono visite "speciali" — primo contatto, ricontrollo dopo problemi, visite stagionali tipo prima dell'estate per il pelo — che hanno un trattamento diverso?

---

## 4. Servizi, prezzi, listino

L'app dovrà mostrare ai clienti cosa possono prenotare e a che prezzo.

### Risposta di Davide e Roby (primo round, aprile 2026)

**Bagno**: il nostro trattamento di igiene essenziale, pensato per mantenere il cane pulito e in salute. Include il lavaggio accurato con prodotti specifici, un'asciugatura professionale, il taglio delle unghie e la pulizia profonda delle orecchie.

**Toelettatura Completa**: include tutto ciò che è previsto nel bagnetto (lavaggio, asciugatura, unghie e orecchie), con l'aggiunta del taglio del pelo, eseguito in base allo standard di razza, esigenze specifiche o preferenze estetiche.

### Punti aperti per ulteriori approfondimenti

I prezzi sono fissi o variano in base al pet (taglia, lunghezza pelo, tempo necessario)? Se variano, su che criterio? E se variano, l'app come dovrebbe mostrarli — un range, un "a partire da", un prezzo che si rivela solo dopo la valutazione?

Esistono servizi che fate ma che *non* volete sull'app? Servizi che fate solo per clienti storici, o solo su richiesta esplicita?

Le "preferenze estetiche" del taglio sono qualcosa che il cliente potrebbe esprimere in anticipo via app (es. "quest'estate vorrei un taglio più corto del solito"), o sono cose che si decidono di persona al momento?

---

## 5. Prenotazioni e appuntamenti

Questo è il punto più delicato del prodotto.

### Risposta di Davide e Roby (secondo round)

Per i nuovi clienti raccogliamo molti dati anche telefonicamente, soprattutto se non sono mai stati in salone. Per quelli storici, invece, fissiamo direttamente l'appuntamento. È importante che prenotino almeno una settimana prima.

### Punti aperti per ulteriori approfondimenti

Per i clienti storici, dove avviene la prenotazione? Telefonata, WhatsApp, di persona quando vengono per un'altra visita? L'app dovrebbe affiancarsi a questi canali o sostituirli?

Quando il cliente storico richiede una prenotazione via app, quale è il flusso ideale di approvazione da parte vostra? Davide o Roby aprono l'app e confermano nei momenti morti? In real-time non realistico?

L'anticipo minimo di una settimana è strict (l'app blocca richieste sotto i 7 giorni) o flexible (l'app le permette ma le segnala come "richiede contatto telefonico")?

Esistono "appuntamenti ricorrenti" — clienti che vengono ogni X settimane in modo prevedibile? Vi sarebbe comodo poterli "schedulare" automaticamente?

---

## 6. Comunicazioni con i clienti

Il telefono e WhatsApp sono i canali centrali.

### Risposta di Davide e Roby (secondo round)

Utilizziamo telefonate, messaggi WhatsApp o messaggi audio WhatsApp. Il tono è sempre molto cordiale e riusciamo ad ottenere tutte le informazioni necessarie.

### Punti aperti per ulteriori approfondimenti

L'uso dei messaggi audio WhatsApp è interessante: suggerisce che le comunicazioni sono spesso ricche, conversazionali, non transazionali. L'app non dovrebbe duplicare un sistema di chat — potrebbe invece offrire scorciatoie verso WhatsApp ("contatta il salone su WhatsApp" come bottone), preservando il vostro canale di lavoro abituale.

Cosa comunicate di solito ai clienti? Promemoria appuntamenti, conferme, foto del pet appena lavato, auguri di compleanno (loro o del pet)?

Ci sono comunicazioni che vi piacerebbe inviare ma che oggi è scomodo gestire a mano? Tipo "vorrei mandare una foto a tutti i clienti del cane appena finito ma è troppo lavoro"?

L'app in futuro potrebbe inviare automaticamente comunicazioni a vostro nome (promemoria, conferme, post-visita). Quali sì, quali no?

---

## 7. Promozioni e fidelizzazione

### Risposta di Davide e Roby (secondo round)

Non abbiamo per ora una tessera fedeltà. Davide ci pensa da tantissimo e vorremmo averla.

### Punti aperti per ulteriori approfondimenti

C'è già un'aspettativa positiva: la tessera fedeltà è una cosa che vorreste avere e che il prodotto digitale può portare. Probabilmente fuori scope per la Fase 1 dell'app, candidato forte per la Fase 2.

Quando ci arriveremo: in che forma vorreste la tessera? Punti accumulati per servizio? Sconti dopo N visite? Premi per anniversari (compleanno cliente, compleanno pet, anniversario della prima visita)?

C'è un budget mentale per la "perdita" di una tessera fedeltà — sapete più o meno quanto vi costerà in sconti? È una domanda per dopo, ma vale la pena tenerla in mente prima di disegnarla.

Esistono già clienti che ricevono attenzioni informali (sconti, regali) per anzianità o frequenza? Sono cose che vorreste formalizzare nel sistema fedeltà o che restano "private" di Davide e Roby?

---

## 8. La zona grigia delle pratiche quotidiane

Tutte le cose che si fanno e che non rientrano in nessuna delle sezioni precedenti.

### Risposta di Davide e Roby (terzo round parziale, maggio 2026)

**Su appunti operativi liberi sui clienti e sui pet:** «sì. Aggiungiamo sempre note sia sul cliente che sul pet».

Conferma operativa: nella pratica quotidiana annotano appunti operativi su entrambe le entità, in modo frequente ("sempre"). Sono note di servizio, internal-only, distinte dai tag categoriali esclusi dalla Decisione 3 di Gate 5 — qui si parla di testo libero, non di strutture qualitative pre-impostate.

### Punti aperti per ulteriori approfondimenti

Esistono "convenzioni interne" — soprannomi per pet difficili, codici tra colleghi, segnalazioni che vi date senza scriverle da nessuna parte ma che sono importanti per il lavoro?

C'è qualcosa che oggi gestite "a memoria" e che vi farebbe comodo poter scrivere da qualche parte nell'app? Tipo "questo cliente è da trattare con attenzione perché ha avuto problemi", "questo pet ha allergie al phon", "questa famiglia ha più cani sotto nomi diversi"?

Cosa vi fa perdere tempo oggi nel gestionale, che vorreste smettere di fare?

Cosa vi piace del gestionale attuale, che non vorreste perdere?

---

## 9. Visione del salone tra tre anni

### Risposta di Davide e Roby (primo round)

Il nostro obiettivo per il prossimo triennio è trasformare il nostro negozio in un'eccellenza per il territorio. Completamente ristrutturato. Non desideriamo assolutamente che sia percepito come un semplice negozio, bensì come un punto di riferimento professionale e un luogo di aggregazione per tutti gli amanti del mondo animale. Come naturalisti, abbiamo una missione: vogliamo che ogni ambiente rifletta la qualità del nostro lavoro, aiutandoci a sensibilizzare le persone alla tutela di questo mondo.

### Risposta di Davide e Roby (secondo round, post-scriptum)

E comunque la Missione Naturalistica è da sempre la nostra missione. La riproponiamo in ogni cosa che facciamo. ♥️

### Nota di contesto (Luigi, aprile 2026)

Davide e Roby sono entrambi laureati in Scienze Naturali. La frase "come naturalisti, abbiamo una missione" non è marketing — è identità professionale radicata nella loro formazione. Il salone è l'estensione operativa di una vocazione scientifico-divulgativa, non l'inverso. Questo dato di contesto orienta diverse scelte di prodotto:

- Lo spazio per contenuti educativi/divulgativi nell'app non è forzato, è coerente con la postura del salone.
- Il posizionamento del SaaS futuro può cercare saloni con vocazione affine (segmento "missionario") oppure presentarsi a un mercato più ampio (segmento generico). Decisione strategica da prendere a tempo debito.
- Le comunicazioni del prodotto possono permettersi un tono educativo ("sapevi che il pelo annodato dei cani può causare problemi cutanei?") senza sembrare forzate o didascaliche, perché rispecchiano la postura abituale del salone.

### Punti aperti per ulteriori approfondimenti

L'app — quando sarà finita — cosa vorreste che cambiasse nel vostro quotidiano? Cosa sognate diventi possibile e oggi non lo è?

Ci sono cose che non vorreste mai dall'app? Tipo "non voglio ricevere notifiche di sera", "non voglio che i clienti possano cancellare appuntamenti senza chiamarmi prima"?

La missione naturalistica è qualcosa che vorreste passasse anche attraverso l'app? Tipo contenuti educativi, segnalazioni stagionali ("attenzione al caldo per i cani anziani"), link a iniziative?

---

## 10. Primo riscontro sulla preview dell'app (maggio 2026)

Il 13 maggio 2026 abbiamo consegnato a Davide e Roby una prima preview navigabile dell'app cliente: schermata di login, home placeholder editoriale, schermata promozioni con due card di esempio (Toelettatura primaverile, Cliente del mese). La consegna era esplicitamente una "bozza" — niente pretesa di completezza, solo prima impressione su tono e direzione.

### Risposta di Davide e Roby (informale, via WhatsApp)

«Soddisfatti dell'interfaccia.»

### Nota di contesto (Luigi, maggio 2026)

La preview era volutamente essenziale — login, home placeholder, due card promozioni. Non c'era abbastanza materiale per chiedere osservazioni articolate, e Davide e Roby avrebbero faticato a "valutare" qualcosa di così minimo. Il loro "soddisfatti" registra l'accettazione del registro visivo e del tono, senza entrare nei dettagli che ancora non c'erano. Per ottenere feedback più specifici servirà mostrare loro le schermate successive (Dashboard reale, Scheda pet, Prenotazione) — Step 6+ della roadmap.

### Decisione collaterale — foto Unsplash

Davide e Roby non hanno inviato foto del loro lavoro insieme alla consegna. Le due immagini Unsplash che avevamo individuato come placeholder per le card promozioni vengono **promosse a scelta di Fase 1**: non sono più transitorie. Se in futuro arriveranno foto reali del salone, le sostituiremo, ma il flusso di prodotto non si blocca aspettando. Coerente con la postura del documento: "la fotografia è parte del lavoro del salone, e arriva quando arriva" — non forziamo il loro tempo.

### Punti aperti per ulteriori approfondimenti

Il prossimo riscontro sostanziale arriverà quando avremo mostrato loro la Dashboard reale (Step 6) e la Scheda pet (Step 7). Da lì in poi le osservazioni potranno essere più puntuali — quali campi della scheda pet vedono utili, come reagiscono al flusso "richiesta in attesa di conferma" della prenotazione, eccetera.

---

## 11. Le prenotazioni nell'app clienti (agosto 2026)

*Prima conversazione a voce del progetto: Davide al microfono, con Claude (voice mode) a condurre e Luigi presente. Trascrizione integrale e sintesi confermata in `docs/workflows/conversazioni/2026-08-18-prenotazioni/`. Le citazioni sono parole di Davide, testuali dalla trascrizione.*

### Il principio: l'app raccoglie, il salone decide

> «La scelta dell'appuntamento deve essere rimandata sempre a noi. Non chiudiamo le porte ai clienti, e deve passare sempre comunque il messaggio a noi che valutiamo se è il caso di inserirlo subito, dopo un giorno, dopo una settimana, dopo un mese. Dobbiamo comunque parlare.»

L'app non conferma mai da sola e **non blocca mai** una richiesta — né sotto la settimana di preavviso, né nei periodi di piena:

> «Facciamole arrivare tutte e poi rispondiamo noi.»

### Regola dell'anticipo: avvisare, non bloccare

Messo davanti alla scelta tra blocco sotto i 7 giorni e avviso non bloccante: *«la seconda scelta mi sembra la migliore»*. Come gestiscono oggi le richieste ravvicinate:

> «Controlliamo bene gli appuntamenti, al cliente diamo un appuntamento se è possibile. Se non è possibile lo rimandiamo di uno o due giorni, secondo anche le sue esigenze.»

### Cosa contiene la richiesta

Pet, servizio, data desiderata — più **età del cane** e **condizioni del pelo**:

> «Sono tutte variabili che dobbiamo valutare per capire se lo possiamo inserire, magari incastrarlo tra altri appuntamenti, o se ha bisogno di un appuntamento più lungo dedicato.»

Con un'avvertenza importante sulle condizioni del pelo — dato da raccogliere ma mai affidabile:

> «Parlandoci riusciamo a capire meglio la situazione, perché potrebbe anche dire una bugia, come fanno spesso al telefono con noi. Però facciamola inserire lo stesso… però va verificata.»

Il tempo dall'ultimo appuntamento invece non si chiede: *«Sappiamo tramite l'applicazione da quanto tempo non ce lo porta»* — anche se *«il cane potrebbe avere un pelo in condizioni peggiorate, e quindi magari serve più tempo»*.

### Dopo l'invio

Lato cliente: stato "in attesa di conferma". La risposta vera arriva su WhatsApp, come oggi, e in fretta:

> «Dipende da quanto siamo pieni, ma c'è sempre qualcuno pronto a rispondere anche in pochi minuti.»

### Abituali, notifiche, periodi di piena

Gli abituali passano dalla richiesta normale, *«per non essere opprimenti nei loro confronti»* — niente promemoria automatici. Le notifiche si riservano a **promozioni** e agli scatti dei **tre livelli di fedeltà** previsti (*«che attivano delle premialità»*). Nei periodi critici (Capodanno, Ferragosto, Natale) un **alert di periodo di piena**: *«magari loro potrebbero dover aspettare un po', o magari non avere proprio il posto»* — avviso informativo, la richiesta parte comunque.

### Orari e preferenza oraria (integrazione del 21 agosto, riferita da Luigi da conversazione con Davide)

Il salone fa **orario continuato 9:00–19:00**; l'ultima ora utile per *avviare* una lavorazione è le 18:00 — regola operativa interna, che governa la conferma degli appuntamenti ma non compare nel modulo cliente. I clienti, quando esprimono una preferenza, dicono quasi sempre «mattina» o «pomeriggio».

**Decisione conseguente (Luigi, 21/8)**: nel modulo di richiesta la preferenza oraria è facoltativa, resa con tre chip — «Mattina (9–13)», «Pomeriggio (13–19)», «Per me è uguale» — con micro-copy «l'orario preciso lo concordiamo noi su WhatsApp». Supera la prima ipotesi a cinque fasce del 19/8, costruita su orari non ancora confermati dalla fonte.

### Nota di contesto (Cowork, agosto 2026)

Tre osservazioni per il progetto. **(a)** L'età del cane: per i pet registrati l'app conosce già la data di nascita — coerentemente con il principio di Davide ("non chiedere ciò che l'app sa già"), il campo andrà chiesto solo se mancante in anagrafica. **(b)** I tre livelli di fedeltà citati confermano l'idea già presente nel bundle Design, che però resta **fuori scope Fase 1**: la registriamo come conferma di direzione per la Fase 2, non come requisito attuale. **(c)** L'alert dei periodi di piena richiede che il salone possa definirli: candidato naturale `tenants.settings`, già previsto come lavoro di Fase C.

---

## 12. Dopo la risposta: il filo che finisce su WhatsApp (dicembre 2026)

Quando un cliente chiede una data dall'app e il salone risponde, il resto della conversazione si sposta su WhatsApp. L'app non ne conserva traccia.

### L'esigenza di Davide (riferita da Luigi il 14 dicembre 2026)

Davide ha detto a Luigi che, nella gestione delle prenotazioni via app, dopo la risposta alla richiesta di disponibilità della data lo storico della conversazione finisce interamente su WhatsApp, e lui

> «perde il controllo»

del flusso che segue. La richiesta, di Davide e Luigi insieme: una funzione dell'app che tenga traccia delle decisioni prese su quella prenotazione.

Le parole fra virgolette sono di Davide, riportate da Luigi. Il resto è la sintesi di Luigi: non c'è ancora una risposta scritta o registrata di Davide.

### Risposta di Davide (15 dicembre 2026, per iscritto a Luigi)

> «Non perdo il controllo: nella schermata in cui ovviamente mi vengono segnalate le richieste dei clienti non c'è più nulla, quindi io non ho uno storico e non ho la possibilità di interrogarlo.»

Il messaggio è riportato da Luigi così come gli è arrivato; la punteggiatura è nostra.

**Lettura di Cowork.** Davide corregge la parola: il problema non è il controllo, è la memoria. La schermata «Richieste» si svuota quando una richiesta si chiude, e non esiste un posto dove ritrovarla e fare domande alle richieste passate. Coincide con la misura del 14/12: lo staff vede solo le richieste in attesa e quelle ritirate negli ultimi giorni.

### Orientamento di Luigi (14 dicembre 2026)

Fra le forme proposte da Cowork, Luigi propende per due, da fare insieme se il lavoro resta contenuto:

- **la storia della richiesta**: una cronologia che l'app compone da ciò che sa già (richiesta inviata, alternative proposte, risposta del cliente, conferma, spostamenti dell'appuntamento), con dentro una riga scritta dal salone per ciò che accade su WhatsApp;
- **l'esito come stato**: dopo WhatsApp il salone segna a che punto è la richiesta, così da avere l'elenco di quelle rimaste in sospeso.

Resta fermo il principio della sezione 11: WhatsApp è il canale, l'app lo accompagna. Non si porta la conversazione dentro l'app.

### Nota di contesto (Cowork, dicembre 2026)

*Rettifica di Cowork, 14/12 ore 10:05:* nella prima stesura due domande chiedevano «chi di voi due». Le ho tolte: il salone usa un accesso solo per decisione di Luigi del 28/8, e l'app non attribuisce nulla a nessuno.

Misurato sul prodotto il 14/12 alle 09:52. Oggi, dopo la risposta del salone, l'app salva il dato e prepara il messaggio WhatsApp; da lì non sa più nulla. Le richieste arrivate dall'app sono 11: 3 confermate con appuntamento, 4 ritirate dal cliente, 4 rifiutate. In una delle rifiutate il cliente aveva accettato una proposta e non è nato nessun appuntamento: non sappiamo cosa sia successo. Il registro degli appuntamenti (`appointment_events`, da `GH-113`) annota quando un appuntamento è stato creato, spostato o annullato, ma non il perché, e non copre le richieste.

Misurato alle 10:03: una richiesta conserva solo il suo ultimo stato. Le alternative proposte vengono cancellate quando la richiesta si chiude, e una richiesta confermata o rifiutata non compare più nella schermata del salone.

### Punti aperti per Davide

- Quando dici che perdi il controllo, cosa ti manca di preciso: sapere **cosa si è deciso**, sapere **se il cliente ha risposto**, o **ritrovare una richiesta** dopo che avete risposto?
- Ti è già capitato un caso concreto? Raccontacelo com'è andato.
- Dopo WhatsApp, in quali situazioni può trovarsi una richiesta? Dillo con le parole che usate al banco (per esempio: «aspettiamo che risponda», «ci siamo messi d'accordo», «non se ne fa niente»).
- La riga che scrivete voi: in che momento della giornata la scrivereste? Al volo dopo il messaggio, o a fine giornata?
- Il cliente deve vedere qualcosa di questa storia nella sua app, o resta solo vostra?

---

## Note operative

Documento aperto. Ogni sezione si rivede quando emergono novità o quando le scelte di prodotto richiedono approfondimenti su un aspetto specifico.

**Storico revisioni:**

- *Aprile 2026 — Primo round*: contributi di Davide e Roby integrati nelle sezioni 1, 2 (parziale), 3 (parziale), 4, 9. Sezioni 5, 6, 7, 8 in attesa di secondo round.

- *Aprile 2026 — Secondo round*: contributi di Davide e Roby integrati nelle sezioni 3 (completata), 5, 6, 7, 9 (post-scriptum). Aggiunta nota di contesto sulla formazione naturalistica dei proprietari. Sezione 8 (zona grigia) e dettagli puntuali su sezione 2 (foto operativa vs identificativa) restano in attesa di terzo round.

- *Maggio 2026 — Terzo round parziale*: tre domande mirate inviate via WhatsApp da Luigi su foto pet (sezione 2) e note libere su clienti e pet (sezione 8). Risposte di Davide e Roby integrate. Sezione 2 (pet difficili da fotografare, campi critici al primo contatto) e sezione 8 (convenzioni interne, momenti "uffa, di nuovo", cosa non vorreste perdere del gestionale attuale) restano aperte per un eventuale quarto round.

- *Maggio 2026 — Primo riscontro sulla preview dell'app*: nuova sezione 10 con risposta informale di Davide e Roby («soddisfatti dell'interfaccia») e decisione collaterale sulle foto Unsplash promosse a scelta finale di Fase 1.

- *Agosto 2026 — Conversazione a voce sulle prenotazioni*: nuova sezione 11 dalla prima conversazione vocale del progetto (Davide + Claude voice mode + Luigi, 18/8). Chiusa la decisione D&R-2 (avviso non bloccante), definiti i campi della richiesta, lo stato "in attesa di conferma", l'alert dei periodi di piena e la politica notifiche. Fonte integrale in `conversazioni/2026-08-18-prenotazioni/`.

- *Dicembre 2026 — Il filo che finisce su WhatsApp*: nuova sezione 12 dall'esigenza di Davide riferita da Luigi il 14/12 (tenere traccia nell'app delle decisioni prese dopo la risposta a una richiesta). Registrati l'orientamento di Luigi (storia della richiesta ed esito come stato) e cinque punti aperti per Davide. Nessuna risposta diretta di Davide ancora.

- *15 dicembre 2026 — Risposta di Davide sulla sezione 12*: il problema è lo storico che non c'è e che non si può interrogare. Integrata la sua frase.
