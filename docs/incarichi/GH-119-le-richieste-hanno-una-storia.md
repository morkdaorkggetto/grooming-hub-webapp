# Incarico GH-119 — Le richieste hanno una storia

**Progetto di appartenenza: Grooming Hub SaaS** — root `/Users/luigimaisto/Desktop/grooming-hub-web/`, worktree applicativo `webapp/`. Canone adottato: 1.3.
**Per:** Codex (una sola sessione, con una sosta dichiarata) · **Da:** Luigi · **Data:** 14 dicembre 2026
**Nasce da:** l'esigenza di Davide riferita da Luigi il 14/12 (`docs/workflows/flussi-operativi-salone.md`, sezione 12) e dalle misure della regia dello stesso giorno.
**Modello:** il registro degli appuntamenti di `GH-113`, `supabase/migrations/20261104155850_gh113_appointment_events_and_soft_cancel.sql` (MD5 `8d4cb2418190388acbb7105dc777f7a0`), righe 1–100.

**Base:** ramo `main`, commit `3591884`. Dopo quel commit possono esserci solo commit di `docs/`.

**Perimetro:**

- un file nuovo in `supabase/migrations/`, un solo atto, di sole aggiunte;
- `scripts/rls-tests/run.mjs` (MD5 `da149265f70ca8d7cc10569dc0a98a58`) e un file nuovo di smontaggio accanto agli altri `teardown-*.sql`;
- il registro di consegna.

**Nessun file sotto `src/`.** Nessuna schermata. Nessun push, merge o deploy.

**Database**, nelle tre categorie del canone:

- **lettura del demo:** ammessa;
- **dati di prova temporanei sul demo:** ammessi, su un pet di prova riconoscibile, con smontaggio scritto prima della prova;
- **qualunque accesso al prodotto:** no. L'atto nel prodotto lo applica la regia, dopo la consegna, con l'autorizzazione di Luigi.

## Da dove nasce

Davide dice che, dopo aver risposto a una richiesta di appuntamento, «perde il controllo» di quello che segue. La regia ha misurato sul prodotto il 14/12 alle 10:03 e alle 10:05:

- **una richiesta conserva solo il suo ultimo stato.** `appointment_requests` è una riga che si sovrascrive: restano `created_at`, l'ultima `staff_responded_at`, l'ultima `customer_responded_at`, `withdrawn_at`;
- **le alternative proposte si cancellano alla chiusura.** `resolve_appointment_request_local` azzera `proposed_alternatives`. Su 11 richieste, 3 sono passate per almeno un giro di proposte (una per tre giri) e in tutte `proposed_alternatives` oggi è vuoto;
- **nessun registro copre le richieste.** `appointment_events` di `GH-113` segue solo `appointments`;
- **le richieste spariscono a cascata** se si elimina il pet, l'utente cliente o il salone (tre chiavi esterne `ON DELETE CASCADE`).

**Decisione di Luigi del 14/12:** si comincia dal registro. Le schermate che lo leggeranno sono un incarico successivo (`CD-14`). Il registro va fatto ora perché ogni richiesta che si chiude prima che esista perde la sua storia.

## Cosa fare

### 1. La tabella `public.appointment_request_events`

In sola aggiunta, sul modello di `appointment_events`. Colonne:

| Colonna | Tipo | Note |
|---|---|---|
| `id` | `bigint` identity, chiave primaria | |
| `occurred_at` | `timestamptz not null default clock_timestamp()` | |
| `actor_user_id` | `uuid` | `auth.uid()`; può essere nullo |
| `actor_kind` | `text not null` | `customer`, `staff` o `system`: vedi punto 3 |
| `action` | `text not null` | `SNAPSHOT`, `INSERT`, `UPDATE`, `DELETE` |
| `request_id` | `uuid not null` | **nessuna chiave esterna**: il registro deve sopravvivere alla richiesta |
| `tenant_id` | `uuid not null` | senza chiave esterna, come in `appointment_events` |
| `pet_id` | `uuid` | |
| `pet_name` | `text not null` | il nome al momento dell'evento |
| `before_state` | `jsonb` | nullo su `INSERT` e `SNAPSHOT` |
| `after_state` | `jsonb` | nullo su `DELETE` |

Indici: `(tenant_id, occurred_at desc)` e `(request_id, id)`.

### 2. Che cosa contiene lo stato

`before_state` e `after_state` hanno le stesse chiavi: `status`, `desired_date`, `time_preference`, `service_id`, `coat_condition_codes`, `proposed_alternatives`, `alternatives_round`, `customer_response`, `chosen_date`, `chosen_time`, `chosen_time_preference`, `appointment_id`, `staff_responded_at`, `customer_responded_at`, `withdrawn_at`, e in più `has_coat_notes` (booleano).

**I testi liberi del cliente non si copiano:** `coat_condition_notes` e `declared_pet_age` restano fuori. Il registro non si può cancellare, e un testo scritto da una persona non deve restare dopo che la sua richiesta è stata eliminata. `has_coat_notes` dice solo se una nota c'era.

### 3. Chi ha agito: il ruolo, non la persona

`actor_kind` vale `customer` se `auth.uid()` è il `customer_user_id` della richiesta; `staff` se `auth.uid()` ha accesso staff al salone (`has_tenant_any_staff_access`); `system` in ogni altro caso, compreso `auth.uid()` nullo. Il salone usa un accesso solo (decisione di Luigi del 28/8): il registro distingue il cliente dal salone, e non cerca di distinguere le persone del salone.

### 4. Il trigger

Una funzione `security definer` con `search_path = ''`, chiamata `after insert or update or delete` su `public.appointment_requests`, per riga.

- **Scrive un evento solo se lo stato cambia:** su `UPDATE`, se `before_state` e `after_state` sono uguali, non scrive nulla.
- **Il nome del pet:** da `public.pets`; se il pet non c'è più (eliminazione a cascata), l'ultimo `pet_name` già scritto nel registro per quella richiesta; in mancanza, `[pet non disponibile]`.
- **Non deve mai far fallire una scrittura sulle richieste.** Come in `GH-113`: ogni errore del registro diventa un `warning` e la scrittura prosegue.
- Revoca di ogni permesso di esecuzione a `public`, `anon`, `authenticated`, `service_role`.

### 5. La fotografia iniziale

Per ogni richiesta che non ha ancora eventi, una riga `SNAPSHOT` con `after_state` e `actor_kind = 'system'`. Nel prodotto oggi le richieste sono 11: dopo l'atto i `SNAPSHOT` devono essere 11.

### 6. Chi può leggere

RLS attiva. Revoca di tutto a `public`, `anon`, `authenticated`, `service_role`; `select` ad `authenticated`; una sola policy di lettura per lo staff del salone (`has_tenant_any_staff_access(tenant_id)`). **Il cliente non legge il registro.** Nessuna policy di scrittura: scrive solo il trigger.

### 7. L'atto è idempotente

`create table if not exists`, `create index if not exists`, `drop policy if exists`, `create or replace function`, `drop trigger if exists`. Rieseguito, non duplica i `SNAPSHOT`.

## Cosa non è in questo incarico

- **Le funzioni che scrivono le richieste non si toccano.** Nemmeno quella che azzera le alternative: il registro le fotografa prima.
- **Nessuna nota scritta a mano e nessun esito:** aspettano le risposte di Davide.
- **Nessuna schermata**, né staff né cliente.
- **Il registro degli appuntamenti di `GH-113`** e i suoi trigger.

## Invarianti

**Le sette funzioni che scrivono su `appointment_requests`**, MD5 di `pg_get_functiondef`, misurate dalla regia sul prodotto il 14/12 alle 10:05. Devono essere identiche dopo l'atto:

| Funzione | MD5 |
|---|---|
| `submit_appointment_request` | `edb274701917905b13ee951f78ca4dbe` |
| `propose_appointment_request_alternatives` | `c69f733a3810b56bef39b81656ffb3b0` |
| `respond_appointment_request_slot` | `1143698888aecdc72b8bf6263f660334` |
| `resolve_appointment_request_local` | `16381d63661a8cde5f123904a70a6be6` |
| `resolve_appointment_request` | `48bd63fae5fdde7164120fd1c1b2856e` |
| `resolve_appointment_request_with_duration` | `4f1e5558c343cdef15d14510bd9f80f5` |
| `withdraw_appointment_request` | `84586c4957dade6cd05fc48df36a8f53` |

Altre misure del prodotto, stessa ora:

- colonne di `appointment_requests`: 23; MD5 di `string_agg(column_name||':'||data_type||':'||is_nullable, '|' order by ordinal_position)` = `91b98b1060abd86d8c4a3f842e4e57fb`;
- trigger su `appointment_requests` prima dell'atto: `prevent_duplicate_pending_appointment_request_before_insert` e `update_appointment_requests_timestamp`. Dopo l'atto: quei due più il nuovo, e nessun altro;
- `appointment_events`: struttura, policy e conteggi non cambiano.

**La query delle impronte, da rifare identica sul demo:**

```sql
select p.proname, md5(pg_get_functiondef(p.oid)) as md5
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind = 'f'
  and pg_get_functiondef(p.oid) ~* '(insert into|update|delete from)\s+(public\.)?appointment_requests'
order by 1;
```

## Che cosa non ho misurato

- **Il demo.** La regia non lo raggiunge. Se le sette impronte o le colonne del demo sono diverse da quelle del prodotto, **fermati e dichiaralo prima di scrivere l'atto**: un registro provato su funzioni diverse non prova niente.
- **Quanti `UPDATE` fa ogni funzione per un solo gesto.** Le attese qui sotto contano un evento per gesto. Se una funzione scrive due volte, dichiaralo: è una scoperta, e decide la regia se va bene così.
- **Se nel prodotto una richiesta è mai stata eliminata a cascata.** Non c'è modo di saperlo: è una delle ragioni del registro.

## La prova mirata, prima di implementare

La premessa più critica: **il registro non deve poter bloccare una richiesta.** Un cliente che non riesce a inviare, o il salone che non riesce a confermare, è un danno al banco; un evento mancante no. Prima di tutto il resto, sul demo, dopo che l'atto è stato applicato: provoca un errore dentro la funzione del registro (dichiara come) e mostra che la scrittura sulla richiesta va a buon fine lo stesso. Poi rimuovi la provocazione e mostra che la funzione è tornata quella dell'atto, per impronta.

Se ritieni più critica un'altra premessa, dillo.

## La sosta

Il demo non riceve atti da Codex: **il file lo incolla Luigi nell'editor SQL del demo.** Quando l'atto è scritto, fermati e consegna a Luigi il percorso del file e il suo MD5. Riprendi quando Luigi dice «applicato»: il primo gesto è verificare sul demo che la tabella, il trigger e la policy ci siano.

## Controprove

Dichiara nel registro. **Righe lette, non «passato».** Le attese vengono da questo incarico, non dal codice.

Su un pet di prova del demo, con il cliente di prova e lo staff di prova:

- **A · conferma diretta.** Il cliente invia; lo staff conferma. Attesi 2 eventi: `INSERT` (`customer`, `after.status = pending`), `UPDATE` (`staff`, `pending` → `approved`, `after.appointment_id` non nullo).
- **B · un giro di alternative.** Il cliente invia; lo staff propone 2 alternative; il cliente ne accetta una; lo staff conferma. Attesi 4 eventi. Nel terzo, `actor_kind = customer` e `after.customer_response = accepted`. Nel quarto, **`before.proposed_alternatives` ha 2 elementi e `after.proposed_alternatives` ne ha 0**: è il dato che oggi si perde.
- **C · ritiro.** Il cliente invia e ritira. Attesi 2 eventi; il secondo `customer`, `after.status = withdrawn`.
- **D · eliminazione a cascata.** Una richiesta del pet di prova, senza appuntamento; si elimina il pet. Atteso un evento `DELETE` con `pet_name` uguale al nome del pet e `after_state` nullo. Gli eventi precedenti di quella richiesta restano.
- **E · nessun cambiamento.** Un `UPDATE` che non tocca nessuna chiave dello stato: 0 eventi nuovi.
- **F · testi liberi.** Una richiesta con una nota sul manto: nel registro nessuna chiave contiene il testo della nota; `has_coat_notes = true`.
- **G · accessi**, nella suite `scripts/rls-tests/run.mjs`: lo staff del salone legge gli eventi del suo salone; il cliente legge 0 righe; lo staff di un altro salone legge 0 righe; nessuno dei tre riesce a inserire, modificare o eliminare.
- **H · idempotenza.** L'atto rieseguito (da Luigi, nell'editor del demo): numero di `SNAPSHOT` invariato, nessun errore.
- **I · invarianti.** Le sette impronte, le colonne e l'elenco dei trigger, prima e dopo.
- **Suite di accesso intera:** rieseguita, con l'esito di prima e di dopo.

**Smontaggio.** Scritto prima della prova, in un file `teardown-*.sql` che Luigi incolla nell'editor del demo: toglie le richieste, gli appuntamenti e gli eventi di prova. Dichiara i residui dopo lo smontaggio: devono essere zero.

Ogni rilievo porta la parola **scoperta** o **recupero**. In fondo: recuperi, passaggi richiesti a Luigi, tempo aggiunto dalla prova mirata.

## Passo finale — lo guarda Luigi

Nessuna schermata cambia. Dopo l'atto nel prodotto, la regia legge il registro e riferisce: 11 `SNAPSHOT`, e alla prima richiesta vera che arriva, i suoi eventi.

## Chiusura

Registro in `docs/consegne/GH-119-le-richieste-hanno-una-storia-esito.md`, committato con l'atto e la suite. In testa: versione e impronta MD5 del canone letto. Niente push, niente merge, niente deploy.
