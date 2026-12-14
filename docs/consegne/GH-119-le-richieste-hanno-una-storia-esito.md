# GH-119 - Interruzione al preflight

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

**File del commit:** solo questo registro. **Fuori istruzione:** nessuna modifica. I file SQL/rollback non versionati preesistenti e la modifica parallela del workflow sono rimasti intatti e fuori stage. Suite RLS, prove A-I, sosta per applicazione dell'atto e smontaggio non sono iniziati.
