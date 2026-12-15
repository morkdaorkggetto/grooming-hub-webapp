# GH-119 - Le richieste hanno una storia

Canone 1.3, letto per intero, MD5 `be5f2d64efa553ec5d34a194c71418b6` (`/Users/luigimaisto/Desktop/_metodo/CANONE.md`). **Ripresa dalla sosta, 15/12/2026, 04:28 CET.** Base `main` / `3591884`, HEAD `1133c44`: `git log --oneline --name-only 3591884..HEAD` mostra solo docs (8ac35e9 e 1133c44). Radice dei percorsi relativi: `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/`.

**Esito finale del 15/12, 04:57 CET: chiuso sul demo.** A–I verificate, 65 PASS, 0 FAIL, 0 SKIP; residui a zero. La conferma conserva le due alternative nello stato precedente e l'eliminazione a cascata non cancella la storia. Nessun accesso al prodotto.

## Preflight recuperato e verifica dopo l'atto

**Recupero:** mancava nel registro il confronto riuscito del 14/12 dopo il ripristino del collegamento. Sul solo demo `qttpinkslhenxrsbhhhg`, connettore SQL: `select 1 as probe` = 1. Prima dell'atto (14/12, sessione delle 10:24 CET) e alla ripresa (15/12, 04:28:31-42 CET), query identica del mandato su `pg_get_functiondef` e, per le colonne, `select count(*), md5(string_agg(column_name||':'||data_type||':'||is_nullable, '|' order by ordinal_position)) from information_schema.columns where table_schema='public' and table_name='appointment_requests'`. Confronto con la misura della regia del 14/12 ore 10:05, senza accesso al prodotto.

| Oggetto | MD5 mandato | MD5 demo prima | MD5 demo dopo |
|---|---|---|---|
| submit_appointment_request | edb274701917905b13ee951f78ca4dbe | edb274701917905b13ee951f78ca4dbe | edb274701917905b13ee951f78ca4dbe |
| propose_appointment_request_alternatives | c69f733a3810b56bef39b81656ffb3b0 | c69f733a3810b56bef39b81656ffb3b0 | c69f733a3810b56bef39b81656ffb3b0 |
| respond_appointment_request_slot | 1143698888aecdc72b8bf6263f660334 | 1143698888aecdc72b8bf6263f660334 | 1143698888aecdc72b8bf6263f660334 |
| resolve_appointment_request_local | 16381d63661a8cde5f123904a70a6be6 | 16381d63661a8cde5f123904a70a6be6 | 16381d63661a8cde5f123904a70a6be6 |
| resolve_appointment_request | 48bd63fae5fdde7164120fd1c1b2856e | 48bd63fae5fdde7164120fd1c1b2856e | 48bd63fae5fdde7164120fd1c1b2856e |
| resolve_appointment_request_with_duration | 4f1e5558c343cdef15d14510bd9f80f5 | 4f1e5558c343cdef15d14510bd9f80f5 | 4f1e5558c343cdef15d14510bd9f80f5 |
| withdraw_appointment_request | 84586c4957dade6cd05fc48df36a8f53 | 84586c4957dade6cd05fc48df36a8f53 | 84586c4957dade6cd05fc48df36a8f53 |
| appointment_requests (23 / 23 / 23 colonne) | 91b98b1060abd86d8c4a3f842e4e57fb | 91b98b1060abd86d8c4a3f842e4e57fb | 91b98b1060abd86d8c4a3f842e4e57fb |

Scarti 0/8. `pg_trigger` non interni: prima `prevent_duplicate_pending_appointment_request_before_insert` e `update_appointment_requests_timestamp`; dopo gli stessi più `gh119_appointment_request_event` AFTER INSERT/UPDATE/DELETE per riga. Prima lettura dopo la sosta: `pg_class`, `pg_policies`, `pg_trigger`, `pg_proc`: `appointment_request_events` presente, RLS attiva, authenticated=r, unica policy `appointment_request_events_staff_select` SELECT con `has_tenant_any_staff_access(tenant_id)`. MD5 di pg_get_functiondef del trigger: `9d8a8232ea83cd540824c89f9465b5a8`. Atto applicato da Luigi, MD5 locale `1fe86fdfd384d5bb94fafc5456760a4f` (comando md5, 15/12 04:28); mandato, modello e suite rimisurati invariati rispetto alla tabella di apertura.

## Verifiche del 15/12 (CET)

**Scoperta, situazione iniziale:** alle 04:29:46, `count(*)` sul demo: 7 pets, 8 appointments, 0 appointment_requests, 0 appointment_request_events (0 SNAPSHOT). Le 11 richieste sono un'attesa della regia per il prodotto, non del demo. In assenza di richieste pregresse il demo non prova una fotografia iniziale non vuota. Nessuna lettura del prodotto. GH-113: 8 eventi, max(id)=8, MD5 colonne con la stessa aggregazione sopra `66b393306f317b493ad4efcc6be60c7b`, MD5 `string_agg(row(p.*)::text,'|' order by policyname)` da pg_policies p `1404266cfdd1448d21da5b4de39a8799`. Base GH-113 misurata **dopo** l'atto e prima delle prove, non disponibile una misura viva precedente all'atto. 24 righe di customer_account_unlink_audit, nessuna successiva alle 04:31:27. Alle 04:36 pg_constraint: 0 FK dal nuovo registro, pg_proc.proacl: solo postgres=X.

**Prova mirata, prima della suite.** Smontaggio scritto prima della prova; per il guasto anche BEGIN/ROLLBACK. Nel solo contesto della transazione, dopo avere creato il pet sintetico Prova, `set_config('request.jwt.claim.sub','GH119-invalid-uuid',true)` provoca una conversione UUID non valida in auth.uid() dentro il trigger. INSERT SQL diretto della richiesta; rimosso il valore locale prima di un UPDATE di controllo. Alle 04:32:49 SELECT sulla richiesta e sugli eventi: richiesta pending persistente nella transazione, 0 eventi INSERT, 1 UPDATE system con before morning e after afternoon. Il connettore non riporta il testo del WARNING. Nessuna funzione sostituita. Dopo rollback alle 04:32:55: 0 pet Prova, 0 richieste, 0 eventi; MD5 funzione prima/durante/dopo `9d8a8232ea83cd540824c89f9465b5a8`. Tempo aggiunto: 6 s fra le due letture, esclusa la preparazione.

**Suite prima/dopo l'estensione G**, entrambe dopo l'applicazione dell'atto. Scoperta: Node Homebrew non parte (libllhttp.9.3.dylib mancante); usato Node 24.21.0 già installato. Comando in webapp:

```sh
GH_RLS_EXPECTED_PROJECT_REF=qttpinkslhenxrsbhhhg GH_RLS_MARKER='[DEMO GH-119]' GH_RLS_APPOINTMENT_MARKER='[DEMO GH-119]' /Users/luigimaisto/.nvm/versions/node/v24.21.0/bin/node scripts/rls-tests/run.mjs
```

04:33, suite originale: 64 PASS, 0 FAIL, 0 SKIP; 04:34, estesa: 65 PASS, 0 FAIL, 0 SKIP. Entrambe exit 0; pulizia ordinaria: 0 pet, visite, customer, richieste, note pet/customer, promozioni e appuntamenti GH-52 marcati. Le righe di audit sopravvivono, perciò lo smontaggio le identifica separatamente.

**A-F**: API Supabase JS con login delle due sonde, staff crea Storia e Cascata; cliente via submit_appointment_request, staff via resolve_appointment_request_local, proposta via propose_appointment_request_alternatives, risposta via respond_appointment_request_slot, ritiro via withdraw_appointment_request. Rilettura staff alle 04:35 per request_id ordinata per id; confronto actor_user_id con sessione e before con after precedente. Nessun doppio evento per gesto.

| Prova | Righe osservate |
|---|---|
| A | 26 INSERT customer null → pending; 27 UPDATE staff pending → approved, appointment_id fe58caa0-3cb4-4632-b439-866cf9f756fa. |
| B | 28 INSERT customer pending; 29 UPDATE staff 0 → 2 alternative (19/12 10:30, 22/12 11:00); 30 UPDATE customer accepted, 2 → 2; 31 UPDATE staff approved, **2 → 0**, appointment_id e7643eeb-237b-4e16-944f-6d12fda7dc80. |
| C | 32 INSERT customer pending; 33 UPDATE customer pending → withdrawn. |
| D | 34 INSERT customer pending conservato; rimosso il solo pet Cascata via staff, 0 richieste per il suo id, 35 DELETE staff, nome [DEMO GH-119] Cascata, before pending, after nullo. |
| E | Prima della cascata, UPDATE della sola declared_pet_age: 1 riga riletta col nuovo valore, solo evento 34 prima e dopo, JSON invariato. |
| F | Alle 04:35:44, VALUES(before_state),(after_state) sugli eventi 26–35: 15 stati non nulli, 15 has_coat_notes=true; jsonb_object_keys contro le 16 chiavi del mandato: 0 scarti; ricerca di entrambi i marcatori di testo e dei due nomi campo sul JSON: 0 occorrenze. |
| G | Evento 14, INSERT customer pending sul pet della suite. SELECT staff/Mario/staff esterno: 1/0/0 senza errori. INSERT, UPDATE e DELETE per ciascuno: 3 × 3 SQLSTATE 42501. Rilettura staff identica. Solo bersaglio sintetico; se una scrittura passa, prova fallita e pulizia tramite fixture. |
| H | Luigi riferisce seconda esecuzione senza errori. Prima (04:35–04:37) e dopo (04:53:39–57): 0 → 0 SNAPSHOT, 34 → 34 eventi, max(id) 35 → 35, 3 → 3 richieste, 0 → 0 senza storia (NOT EXISTS su request_id). Riletti per request_id in ordine di id: A 26–27, B 28–31, C 32–33, D 34–35, comprese le due righe della richiesta eliminata. Nessun duplicato. OID trigger 50987 → 50989 e policy 50985 → 50988 (pg_trigger e pg_policy): ricreazione osservata. |
| I | Alle 04:53:39–57 ripetute le query in testa: tutte le sette funzioni e le 23 colonne con gli stessi MD5 della tabella, stessi tre trigger, stessa funzione GH-119, RLS attiva e unica policy SELECT staff. pg_indexes: PK e due indici previsti. GH-113 stabile rispetto a prima della riesecuzione: 40 eventi inclusi i 32 di prova; MD5 colonne e policy invariati. |

## Smontaggio verificato

Luigi ha eseguito lo script sul demo senza errori. Scritto prima delle prove, poi ristretto anche agli ID delle due suite (04:36:13: 24 eventi GH-119 id 2–25 e 30 GH-113 id 84–113; i restanti sono sui pet GH-119). Gli eventi DELETE della pulizia sono inclusi per pet nella stessa transazione.

| SELECT count(*) per tenant demo, marcatori e ID dello smontaggio | Prima (04:35:22 e 04:54:03) | Residui (04:56:38) |
|---|---:|---:|
| Pet sintetici ancora presenti | 1 | 0 |
| Richieste | 3 | 0 |
| Appuntamenti | 2 | 0 |
| Eventi richiesta GH-119 | 34 | 0 |
| Eventi appuntamento GH-113 | 32 | 0 |
| Scollegamenti GH-44 | 4 | 0 |

Controcontrollo globale 04:56:38–04:57:03, stessi count(*) delle 04:29: 7 pet, 8 appuntamenti, 0 richieste, 0 eventi richiesta, 8 eventi GH-113 (max id 8), 24 scollegamenti. Zero righe anche cercando i quattro UUID di scollegamento, gli appuntamenti A/B, GH-52 e gh103-denied-%, eventi GH-113 con id > 8, marcatori pet e visite GH-119/GH-44, inviti inv_gh44_%, telefoni fixture e promozioni GH-49. Con le query del preflight: 0 scarti su 8, stessi tre trigger, stessa impronta funzione GH-119, RLS e sola policy staff presenti; MD5 di colonne e policy GH-113 identici alle 04:29. Nessuna nuova scrittura di verifica.

## File del giro

| Percorso sotto la radice dichiarata | Motivo / MD5 con md5, 04:36 |
|---|---|
| `supabase/migrations/20261214092701_gh119_appointment_request_events.sql` | Atto additivo, fotografia e trigger con proiezione esplicita, RLS staff. 1fe86fdfd384d5bb94fafc5456760a4f |
| `scripts/rls-tests/run.mjs` | G, isolamento e scritture negate. 18347c085d964a5cf11f97299bd1b437 |
| `scripts/rls-tests/teardown-gh119-request-events.sql` | Smontaggio circoscritto al demo e alle fixture. 0dae41cfc15a86e234a612e69e4fad04 |
| `docs/consegne/GH-119-le-richieste-hanno-una-storia-esito.md` | Registro unico, inclusa l'interruzione superata. |

## Storico: interruzione iniziale del 14/12 (superata)

**Esito:** interrotto prima dell'atto SQL. La query delle impronte sul solo demo fallisce con `28P01`, quindi le sette funzioni non sono confrontabili con la produzione. Nessuna migration, fixture, modifica alla suite, scrittura sul database, lettura della produzione, push, merge o deploy.

**Canone:** versione 1.3, `~/Desktop/_metodo/CANONE.md`, MD5 `be5f2d64efa553ec5d34a194c71418b6`, letto per intero il 14/12/2026. **Mandato:** `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/docs/incarichi/GH-119-le-richieste-hanno-una-storia.md`, MD5 `ba4917f841eb0ab507f2c58595af8dc6` alle 10:10 CET, coincidente con l'impronta richiesta. Base `main`/`3591884`, HEAD identico alle 10:10 CET. Il documento del mandato e la modifica a `docs/workflows/flussi-operativi-salone.md` erano gia presenti e restano fuori dal commit.

## Misure

| Controllo | Esito |
| --- | --- |
| `md5 -q /Users/luigimaisto/Desktop/grooming-hub-web/webapp/scripts/rls-tests/run.mjs` | `da149265f70ca8d7cc10569dc0a98a58`, coincide col mandato. |
| `md5 -q /Users/luigimaisto/Desktop/grooming-hub-web/webapp/supabase/migrations/20261104155850_gh113_appointment_events_and_soft_cancel.sql` | `8d4cb2418190388acbb7105dc777f7a0`, coincide col mandato. |
| Progetto demo `qttpinkslhenxrsbhhhg` | Il connettore lo vede come `grooming-hub-demo`, `ACTIVE_HEALTHY`; `supabase/.temp/project-ref` coincide. Nessun altro progetto interrogato. |
| Query delle sette impronte, eseguita identica a quella del mandato | `FATAL: 28P01: password authentication failed for user "postgres"`. Nessuna riga restituita. |
| `select 1 as probe` sullo stesso demo | Stesso `28P01`: non e un errore della query delle impronte. |
| Collegamento locale | `.env.local` contiene solo URL/chiave anon e password degli account di prova, nessuna variabile di connessione PostgreSQL; `supabase/.temp/pooler-url` non contiene password. Nessun valore segreto mostrato. |

**Soglia d'arresto:** il mandato chiede di fermarsi prima di scrivere l'atto se le sette impronte o le colonne demo non coincidono con il prodotto. Qui non si riesce nemmeno a misurarle; procedere userebbe una premessa non verificata. **Scoperta:** 1 impedimento di autenticazione PostgreSQL sul demo. **Recuperi:** 0. **Passaggi richiesti a Luigi:** 1, ripristinare il collegamento SQL al demo senza inviare password in chat; poi rieseguire la query identica e il confronto delle 23 colonne prima di autorizzare la ripresa. **Tempo aggiunto dalla prova mirata:** 0, non raggiunta perche l'atto non e stato scritto/applicato. Tempo della ricognizione: 10:10-10:12 CET, circa 2 minuti.

**File del commit di interruzione 8ac35e9:** solo questo registro. In quel momento suite RLS, prove A-I, sosta per applicazione dell'atto e smontaggio non erano iniziati.

## Chiusura

Rimisurati con md5 alle 04:56: mandato, canone, modello GH-113 e i tre file tecnici coincidono con le impronte dichiarate. Nessun fuori istruzione: nessun file src, nessun intervento sulle sette funzioni o sui trigger GH-113. SQL e rollback preesistenti fuori stage. Nessun push, merge o deploy. Per risalire al commit locale di consegna: `git log -1 --format=%H -- scripts/rls-tests/teardown-gh119-request-events.sql`.

Passo della regia, previa autorizzazione di Luigi: applicare solo la migrazione sul prodotto, verificare gli 11 SNAPSHOT attesi rispetto alle richieste presenti e riferire gli eventi della prima richiesta vera. Lo smontaggio è esclusivamente demo.

**Recuperi: 1** (preflight riuscito non trascritto alla sosta). **Passaggi richiesti a Luigi: 4** (ripristino SQL, applicazione, riesecuzione, smontaggio). **Tempo aggiunto dalla prova mirata:** 6 s misurati tra lettura e riscontro del rollback; preparazione non cronometrata.
