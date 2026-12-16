# Incarico SC-01 — Sierra Chat risponde al gestionale

**Progetto:** Sierra Chat, l'app WhatsApp per l'iMac del salone (High Sierra), al servizio di Grooming Hub — root `/Users/luigimaisto/Desktop/grooming-hub-web/`. Canone adottato: 1.3.
**Per:** Codex (una sola sessione) · **Da:** Luigi · **Data:** 16 dicembre 2026
**Nasce da:** la decisione di Luigi del 16/12 (strada A): i pulsanti WhatsApp del gestionale, sull'iMac del salone, devono aprire Sierra Chat invece di WhatsApp Web in Chrome. Il gestionale fa la sua parte con `GH-121`.

**Base:** la cartella `Sierra Chat 0.5 - sorgenti/` nella root, letta dalla regia il 16/12 alle 18:31. Impronte MD5:

| File | MD5 |
|---|---|
| `Launcher.m` | `bf8424c35dbd4fb80332074b10371af2` |
| `package.py` | `c412451021a18652e60a3b549f7e9b0a` |
| `shell.js` | `35cab48e55ae7454e245634184332752` |
| `SierraDesktop.sys.mjs` | `90266b570249b94bffacfab2ef155e2f` |
| `SierraBackground.sys.mjs` | `2bc960398211520bb9d4b95bc38767c2` |
| `build.sh` | `dbebcefb06d56dd073eb2f4fd6c321e2` |
| `LEGGIMI.md` | `7d83e9f52f4a6b42740229ad3217e87f` |

Se un'impronta non coincide, fermati e dichiaralo.

**Perimetro:**

- **la 0.5 non si tocca**: né i sorgenti né `Sierra Chat.app` nella root. È la versione in uso sull'iMac e la via di ritorno;
- copia la cartella in `Sierra Chat 0.6 - sorgenti/` e lavora lì;
- l'app costruita va in `Sierra Chat 0.6 - app/`, con lo zip come da `LEGGIMI.md`;
- il registro di consegna.

**Nessun account WhatsApp reale.** Le prove usano solo profili temporanei vuoti, come quelle della 0.5: ci si può fermare alla schermata del QR. Il profilo di Davide sta sull'iMac e non si raggiunge da qui. Nessun accesso al database del gestionale.

## Da dove nasce

Sull'iMac del salone il gestionale gira in Chrome 116.0.5845.187, l'ultima versione per High Sierra. I pulsanti WhatsApp aprono `https://wa.me/…` e quindi WhatsApp Web in Chrome. Davide usa invece Sierra Chat, già collegata al suo account. Oggi Sierra Chat non si fa chiamare da un collegamento: nell'`Info.plist` non c'è nessun indirizzo registrato (misurato dalla regia nell'app 0.5).

## Il contratto con il gestionale

Lo stesso in `SC-01` e in `GH-121`, scritto qui una volta sola:

```
sierrachat://send?phone=<cifre>&text=<testo codificato in percent-encoding UTF-8>
```

- `phone`: solo cifre, prefisso internazionale compreso e senza `+` (per esempio `393331234567`), da 8 a 15 cifre;
- `text`: facoltativo, al massimo 4000 caratteri dopo la decodifica.

## Cosa fare

### 1. Sierra Chat ha un indirizzo

Registra lo schema `sierrachat` nell'`Info.plist` (in `package.py`), così macOS apre con Sierra Chat i collegamenti `sierrachat://`.

### 2. L'indirizzo diventa la chat

Quando arriva un collegamento valido, Sierra Chat carica `https://web.whatsapp.com/send?phone=<phone>&text=<text>` **nella scheda di WhatsApp già aperta** (non in una nuova), e porta la finestra in primo piano anche se era nascosta (`SierraBackground.reveal`).

Il meccanismo lo scegli tu e lo dichiari. Due vincoli che vengono dalla 0.5:

- il programma di avvio lancia il motore con `-no-remote` (`Launcher.m`), quindi fra due istanze non passano indirizzi: l'indirizzo arriva come evento di macOS all'istanza in corso, o all'avvio se l'app era chiusa;
- **un `sierrachat:` non deve mai tornare a macOS come protocollo esterno**: Sierra Chat ne è il gestore, e si creerebbe un giro senza fine.

### 3. Solo numero e testo

Qualunque sito può chiamare un indirizzo `sierrachat://`. Se il collegamento non rispetta il contratto (schema, percorso `send`, `phone` di 8–15 cifre, `text` entro 4000 caratteri, nessun altro parametro che cambi la destinazione), Sierra Chat **non naviga da nessuna parte**: al massimo torna alle chat. Mai un caricamento diverso da `https://web.whatsapp.com/send`.

### 4. Il segnalatore di crash si spegne

Rilievo dell'audit della regia del 16/12: nella 0.5 `crashreporter.app` è incluso e attivo, e un crash può inviare a Mozilla parti di memoria della sessione WhatsApp. Spegnilo: escludi dal pacchetto il segnalatore e i suoi strumenti e disattivalo all'avvio. Dichiara come.

### 5. Versione e istruzioni

Versione `0.6`, build `6`. Aggiorna `LEGGIMI.md`: la sezione sull'indirizzo `sierrachat://`, come si sostituisce la 0.5 (uscire con Esci dal menu del Dock, mettere da parte la 0.5, avviare la 0.6) e cosa succede la prima volta che Chrome chiede di aprirla.

## Cosa non è in questo incarico

- Il gestionale e il suo interruttore: `GH-121`.
- Ospitare il gestionale dentro Sierra Chat (strada B): rinviata da Luigi.
- Aggiornare il motore oltre la 115.47.0.

## Invarianti

- **Lo stesso profilo**: `~/Library/Application Support/Sierra Chat/Profilo`, con gli stessi controlli di oggi (permessi 0700, proprietario, `O_NOFOLLOW`, una sola istanza). Sostituendo la 0.5 con la 0.6 la sessione di Davide deve restare collegata.
- **Le funzioni della 0.5 restano**: barra del dominio per gli altri siti, chiusura in background, contatore nel Dock, notifiche, menu.
- Firefox d'origine verificato per firma come in `build.sh`; motore 115.47.0.
- Identificativo `it.luigimaisto.SierraChat` invariato: macOS lo usa per i permessi già concessi su notifiche, microfono e fotocamera.

## Che cosa non ho misurato

- **Come Gecko 115 riceve un indirizzo con schema proprio** sotto `-no-remote`, ad app aperta e ad app chiusa. È la ragione della prova mirata.
- **Cosa succede alla bozza o a una chiamata in corso** quando la scheda di WhatsApp ricarica per aprire una chat nuova. Misuralo per quanto possibile senza account e dichiaralo.
- **High Sierra**: le prove sono su Apple Silicon. Su Intel 10.13 la prova la fa Luigi.

## La prova mirata, prima di implementare

La premessa più critica: **un collegamento `sierrachat://` arriva davvero a Sierra Chat**, in tre stati: app in primo piano, app nascosta con il pulsante rosso, app chiusa. Prima del resto, una versione di prova che si limiti a registrare l'indirizzo ricevuto, aperta con `open 'sierrachat://send?phone=390000000000&text=prova'` nei tre stati. Se il caso «app chiusa» perde l'indirizzo, fermati e dichiaralo prima di proseguire: è una decisione su quanto vale l'app.

## Controprove

Dichiara nel registro. **Comandi ed esiti.**

- I tre stati della prova mirata con la 0.6 finita: la scheda di WhatsApp mostra `web.whatsapp.com/send?phone=…` (la schermata del QR va bene) e la finestra è davanti.
- **Una sola scheda** dopo tre collegamenti di fila.
- **Collegamenti da rifiutare**, ciascuno con l'esito: schema giusto e percorso diverso; `phone` con lettere; `phone` di 3 cifre; `text` oltre 4000 caratteri; un parametro che prova a cambiare destino (per esempio `&url=https://esempio.invalid`); un `sierrachat://` senza nulla. Nessuno carica pagine diverse da WhatsApp.
- **Nessun giro**: nel registro dei processi, un solo processo Sierra Chat dopo ogni prova.
- **Testo con accenti, a capo, emoji ed «e commerciale»** (`&`): arriva intero nel campo di WhatsApp Web (se la schermata del QR lo impedisce, dichiaralo e verifica l'indirizzo caricato).
- **Segnalatore di crash**: assente dal pacchetto e spento; comando ed esito.
- **Il profilo**: stesso percorso, permessi 0700.
- Le prove della 0.5 (`qa-run.py`, `fixture.py`, `qa-background.py`) rieseguite con esito.
- `codesign --verify --deep --strict` sull'app finale.
- Elenco dei file cambiati rispetto alla 0.5, con impronte.

Ogni rilievo porta la parola **scoperta** o **recupero**. In fondo: recuperi, passaggi richiesti a Luigi, tempo aggiunto dalla prova mirata.

## Passo finale — lo guarda Luigi

Sull'iMac del salone: esci dalla 0.5, mettila da parte, avvia la 0.6 e controlla che WhatsApp sia ancora collegato senza QR. Poi, dal Terminale dell'iMac, `open 'sierrachat://send?phone=<il tuo numero>&text=prova'`: deve aprirsi la chat con te con «prova» già scritto, senza inviarlo. Prova con l'app davanti, nascosta e chiusa. La domanda è **«cosa non ti torna?»**.

## Chiusura

Registro in `webapp/docs/consegne/SC-01-sierra-chat-risponde-al-gestionale-esito.md`. In testa: versione e impronta MD5 del canone letto. I sorgenti 0.6 e l'app restano nella root, fuori dal repository. Niente push.
