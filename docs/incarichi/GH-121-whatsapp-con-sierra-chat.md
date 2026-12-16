# Incarico GH-121 — Su questo computer, WhatsApp si apre con Sierra Chat

**Progetto di appartenenza: Grooming Hub SaaS** — root `/Users/luigimaisto/Desktop/grooming-hub-web/`, worktree applicativo `webapp/`. Canone adottato: 1.3.
**Per:** Codex (una sola sessione) · **Da:** Luigi · **Data:** 16 dicembre 2026
**Nasce da:** la decisione di Luigi del 16/12 (strada A). L'app fa la sua parte con `SC-01` (`docs/incarichi/SC-01-sierra-chat-risponde-al-gestionale.md`): i due incarichi sono indipendenti e possono correre insieme; la prova completa si fa quando ci sono tutti e due.

**Base:** ramo `main`, commit `25a5e48`. Impronte MD5 misurate dalla regia il 16/12 alle 18:31:

| File | MD5 |
|---|---|
| `src/apps/staff/lib/whatsapp.js` | `f12f7e7aad52185d494301988e76ac85` |
| `src/apps/staff/components/StaffRequestAlerts.jsx` | `ab194581341c583e080a45c9bcc4582b` |
| `src/apps/staff/StaffApp.jsx` | `a0fec9a6f5cac548e27d116e9f6245d3` |

Se un'impronta non coincide, fermati e dichiaralo.

**Perimetro:** `whatsapp.js`; i file dell'app staff che mostrano i pulsanti WhatsApp elencati al punto 2, solo dove serve passare dalla funzione nuova; il file che ospita l'interruttore (punto 3), dichiarato; eventuale file nuovo sotto `src/apps/staff/`; il registro.

**Database**, nelle tre categorie del canone: lettura del demo ammessa; dati di prova temporanei sul demo ammessi con ripristino verificato; **qualunque accesso al prodotto: no**. Nessuna migrazione. Nessun push, merge o deploy.

## Da dove nasce

Sull'iMac del salone (High Sierra, Chrome 116) Davide usa WhatsApp dentro Sierra Chat. I pulsanti del gestionale aprono `https://wa.me/…` (`buildWhatsAppUrl`, `whatsapp.js` riga 22–28), quindi WhatsApp Web in Chrome.

## Il contratto con Sierra Chat

Quello di `SC-01`, identico:

```
sierrachat://send?phone=<cifre>&text=<testo codificato in percent-encoding UTF-8>
```

`phone` sono le cifre che oggi `normalizePhone` mette dopo `wa.me/`; `text` è il messaggio che oggi va nel parametro `text`.

## Cosa fare

### 1. Un interruttore per apparecchio

«Su questo computer apri WhatsApp con Sierra Chat», **spento per impostazione**, ricordato nel browser (come la preferenza del suono degli avvisi in `StaffRequestAlerts.jsx`). Accanto, una frase: «Solo se su questo computer è installata Sierra Chat.» Non è legato all'account: il salone ha un accesso solo.

### 2. Solo i pulsanti dello staff

Con l'interruttore acceso, i pulsanti WhatsApp **del gestionale** usano il collegamento `sierrachat://`; spento, restano `wa.me` come oggi. I posti, misurati dalla regia con `grep` alle 18:31:

- `pages/ClientDetail.jsx` (contatto del cliente, invito);
- `pages/DailyAppointments.jsx`;
- `pages/Calendar.jsx`;
- `pages/Contacts.jsx`;
- `pages/CustomerRequests.jsx` (passaggio a WhatsApp dopo una risposta).

**Non cambiano mai**, interruttore o no: l'app cliente (`src/apps/customer/…`, che importa `buildWhatsAppUrl` da `whatsapp.js`), la tessera pubblica (`PublicPetCard.jsx`) e il vecchio portale (`CustomerPortal.jsx`): sono pagine per i clienti, e i clienti non hanno Sierra Chat. La soluzione la scegli tu e la dichiari: l'importante è che quei tre percorsi non possano produrre un `sierrachat://`.

### 3. Dove sta l'interruttore

Un solo posto, raggiungibile dallo staff. Proponilo e dichiaralo: preferibilmente dove l'app staff già tiene preferenze di questo apparecchio.

## Cosa non è in questo incarico

- L'app Sierra Chat: `SC-01`.
- Ospitare il gestionale dentro Sierra Chat (strada B): rinviata.
- Il riconoscimento automatico dell'app: una pagina web non sa se un'app è installata; per questo c'è l'interruttore.

## Invarianti

- **Interruttore spento ⇒ tutti i collegamenti identici a oggi**, carattere per carattere.
- **App cliente, tessera pubblica e portale: identici a oggi in ogni caso.**
- I testi dei messaggi non cambiano.
- `StaffRequestAlerts.jsx` cambia solo se l'interruttore va lì, e il suono degli avvisi resta com'è.

## Che cosa non ho misurato

- **Come si comporta Chrome 116** con un indirizzo `sierrachat://` aperto da `target="_blank"` o da `window.open`: potrebbe lasciare una scheda vuota. Misuralo nel Chrome che hai e dichiara la versione; la prova su Chrome 116 la fa Luigi sull'iMac.

## La prova mirata, prima di implementare

La premessa più critica: **un cliente non deve mai ricevere un `sierrachat://`**, perché sul suo telefono il pulsante non farebbe nulla. Prima della pagina: con l'interruttore acceso nello stesso browser, mostra che l'app cliente e la tessera pubblica producono ancora `wa.me`.

## Controprove

- Tabella con **ogni pulsante** del punto 2: collegamento con interruttore spento (uguale a prima) e acceso (`sierrachat://…`), con il numero e il testo ricavati dallo stesso messaggio.
- I tre percorsi per i clienti con interruttore acceso: `wa.me`.
- Un testo con accenti, a capo, emoji e `&`: codificato in modo che `SC-01` lo decodifichi intero (confronto stringa prima → dopo la decodifica).
- Interruttore: acceso, ricarica della pagina, ancora acceso; cancellati i dati del sito, torna spento.
- Build verde; `git diff --stat` con i soli file del perimetro.

Ogni rilievo porta la parola **scoperta** o **recupero**.

## Passo finale — lo guarda Luigi

Dopo il deploy e con la 0.6 installata, sull'iMac: accendi l'interruttore, apri un cliente, tocca WhatsApp; la prima volta Chrome chiede di aprire Sierra Chat: «Consenti sempre». Deve aprirsi la chat con il messaggio pronto. Poi su un telefono: stesso pulsante, deve aprire WhatsApp come oggi. La domanda è **«cosa non ti torna?»**.

## Chiusura

Registro in `docs/consegne/GH-121-whatsapp-con-sierra-chat-esito.md`, committato col codice. In testa: versione e impronta MD5 del canone letto. Niente push, merge o deploy.
