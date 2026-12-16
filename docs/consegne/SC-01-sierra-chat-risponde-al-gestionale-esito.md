# SC-01 — Sierra Chat risponde al gestionale — esito

**Canone operativo 1.3 adottato e letto integralmente** · MD5 `be5f2d64efa553ec5d34a194c71418b6` · `/Users/luigimaisto/Desktop/_metodo/CANONE.md` · 16/12/2026, controllo delle 18:38 e riconferma alle 18:54:10 CET.

## Esito

**0.6 build 6 consegnata. Prova del primo piano superata nei tre stati sulla versione definitiva a Mac sbloccato.** Il 16/12/2026 la finestra è rimasta davanti quando era attiva ed è tornata davanti sia dopo il clic sul pulsante rosso sia partendo ad app chiusa. La verifica riguarda Apple Silicon. Resta la riserva sui metadati Finder della copia espansa sul Desktop. Usare lo ZIP estratto fuori dalla cartella sincronizzata, dove la firma supera il controllo rigoroso.

- Archivio `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra-Chat-0.6.zip`, 143213781 byte, SHA-256 `754eb27305d7b0fefcd9542d9e36ef1e49fa15e5fc5701231b6523b166859c28`, MD5 `1b31bf208ba95fa8df8745930293a3b6`.
- App `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra Chat.app`. Sorgenti e istruzioni in `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti`.
- Solo registro nuovo in `/Users/luigimaisto/Desktop/grooming-hub-web/webapp/docs/consegne/SC-01-sierra-chat-risponde-al-gestionale-esito.md`. Nessuna modifica al gestionale, al diario, alle migrazioni o alla 0.5. Nessun accesso al database gestionale, nessun account reale, invio, push o deploy.

## Base e metodo

Tutte le ore sono del 16/12/2026 CET. Root `/Users/luigimaisto/Desktop/grooming-hub-web`. Lavoro diretto nelle due cartelle nuove fuori Git. In `/Users/luigimaisto/Desktop/grooming-hub-web/webapp`, alle 18:38:37, `git --no-optional-locks log -1` e `git --no-optional-locks status -sb` danno main, 25a5e4840e43ab3bcb2d1c6c87875d0a7deb538a e otto voci preesistenti non tracciate, comprese le due schede di incarico. Diario letto fino alla voce GH-120 del 15/12, sezione iniziale dell’11/11. L’ambito è l’app macOS. Le impronte SQL sono fuori incarico.

- `md5 -q "/Users/luigimaisto/Desktop/grooming-hub-web/webapp/docs/incarichi/SC-01-sierra-chat-risponde-al-gestionale.md"` = `f188d9fd4c3bee4725d8474bfc264eeb`, uguale alla richiesta. Sette confronti MD5 alle 18:38:37 sui file della root e alle 18:54:10, sette coincidenze. Prima e dopo nelle tabelle.
- 18:39:04, `ditto` dei sorgenti e `diff -qr` senza differenze. Manifesto dei 118 file 0.5, 23 sorgenti e 95 file dell’app, ottenuto dalla root con `find "Sierra Chat 0.5 - sorgenti" "Sierra Chat.app" -type f -exec md5 {} + | LC_ALL=C sort`. Alle 18:48:49 confronto `cmp` identico. MD5 dei manifesti `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/before` e `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/after` = `ed89e5677f564e1dda23a7e50895b3a3`.
- Ambiente macOS 27.0.1, Apple Silicon. Firefox sorgente `/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/sierra-build-7UyIsp/Sierra Chat.app/Contents/Helpers/Firefox.app`, 115.47.0 misurato via plist. Verifica delle 18:50:27–31 e a ogni build con `codesign --verify --deep --strict --all-architectures -R='anchor apple generic and identifier "org.mozilla.firefox" and certificate leaf[subject.OU] = "43AQ936H96"'` sull’originale, esito 0. Identificativo app invariato `it.luigimaisto.SierraChat`. Con `lipo -archs` e `otool -arch x86_64 -l` alle 18:48:13, launcher, motore e libreria contengono arm64 e x86_64. Minimo Intel 10.13 per launcher e libreria, 10.12 per il motore. Nessuna esecuzione Intel.

## Prova mirata prima dell’implementazione

**Scoperta.** Dalle 18:39:05 alle 18:41:40, 155 secondi misurati da `date +%s` (1797442745–1797442900). Copia usa e getta della 0.5 con schema, intercettazione di sola misura in `bch_handle`, blocco del rinvio esterno, profilo vuoto e chiusura automatica. Prima della modifica funzionale. Script e traccia locali `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/probe2.sh` e `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/sonda2.log`. La prova ha usato `lsregister -f` sulla copia `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/sonda/Sierra Chat.app`, verifica del destinatario con NSWorkspace e, ogni volta,

```sh
open 'sierrachat://send?phone=390000000000&text=prova'
```

| Stato prima di open | Osservazione |
|---|---|
| Chiusa, 18:41:20 | Alle 18:41:23.607 evento stato 2 con -url e indirizzo intero. Solo alle 18:41:23.747 arriva lo stato 0 con -new-window e la home. |
| Davanti, 18:41:27 | focus true, hidden false, una scheda. Alle 18:41:27.422 stesso -url. |
| Nascosta, 18:41:33 | Evento close annullato dal gestore del pulsante rosso, hidden true e focus false. Alle 18:41:33.140 stesso -url. |

Un solo PID osservato, 75296. Finestra singola, uscita automatica. Nessun click fisico. Il caso ad app chiusa ha superato la condizione per proseguire.

## Intervento e contratto

1. **Scoperta.** Nella 0.5 mancava CFBundleURLTypes. Ora `package.py` registra `sierrachat` con ruolo Viewer. Il validatore di BrowserContentHandler in Gecko 115 consuma -url prima della risoluzione ordinaria. In modalità remota rimuove gli argomenti e imposta preventDefault anche se il valore è invalido. La preferenza network.protocol-handler.external.sierrachat è falsa e bloccata. Resta -no-remote.
2. **Scoperta.** `SierraLinks.sys.mjs` conserva in memoria l’ultima destinazione valida in attesa di delayedStartupPromise. Seleziona la scheda WhatsApp già presente, chiama SierraBackground.reveal e apre nella scheda corrente. In assenza di una scheda WhatsApp riusa la selezionata. Il launcher richiede a Gecko di rigenerare la cache di avvio con -purgecaches perché la build del motore resta la stessa anche sostituendo l’app nello stesso percorso.
3. **Scoperta.** Un solo formato ammesso, `sierrachat://send?phone=<8–15 cifre ASCII>&text=<UTF-8 percent-encoded>`, con testo facoltativo. Limite di 4000 punti di codice dopo decodifica, più letterale come %2B, + come spazio. Scarto di parametri aggiuntivi, frammenti, duplicati e UTF-8 malformato. Ricostruzione con encodeURIComponent sulla sola destinazione fissa `https://web.whatsapp.com/send`. Nessun invio automatico.
4. **Scoperta.** Esclusi crashreporter.app, minidump-analyzer e pingsender. Tolti endpoint e attivazione da application.ini, che dichiara di non essere usato in questo avvio. Il launcher elimina MOZ_CRASHREPORTER e imposta MOZ_CRASHREPORTER_DISABLE=1 e MOZ_CRASHREPORTER_NO_REPORT=1 prima di execv. Spente le preferenze di controllo e invio automatico. `Services.appinfo.QueryInterface(Ci.nsICrashReporter).crashReporterEnabled` ha restituito false sia in qa-run sia alle 18:47:39 nella prova grafica, con entrambe le variabili a 1. Nessun crash provocato.
5. Versione 0.6, build 6, istruzioni su Dock, passaggio dalla 0.5, prima richiesta Chrome, testo e ripristino in `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti/LEGGIMI.md`. Chrome 116 e GH-121 non sono stati collaudati qui.

## Controprove

**Scoperta.** Percorsi temporanei sotto `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01`, indicati per ripetibilità locale finché disponibili. Build con `QA_BUILD=1 QA_DESKTOP=1 QA_LINKS=1 ./build.sh "$FF"`, dove FF è il Firefox verificato. Registro `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/test4/Sessione di prova/Sierra Chat/Profilo/links.jsonl`, comandi e processi in `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/t4.log`, esecutore `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/final-qa.py`. Sempre profilo isolato. Segnali di prova close e quit assenti nella release.

Comandi equivalenti eseguiti uno alla volta. Prima del terzo, il collaudo genera lo stesso evento close del pulsante rosso e aspetta hidden true.

```sh
U='sierrachat://send?phone=390000000000'
open "$U&text=prova"
open "$U&text=seconda"
open "$U&text=Caff%C3%A8%20%26%20t%C3%A8%0A%F0%9F%90%BE"
for i in 0 1 2; do open "$U&text=fila$i"; done
open 'sierrachat://altro?phone=390000000000'
open "${U}a"
open 'sierrachat://send?phone=390'
open "$U&text=$(python3 -c 'print("a"*4001)')"
open "$U&url=https://esempio.invalid"
open 'sierrachat://'
ps -axo pid,comm | grep '/SierraChatCore$'
```

| Ora e ingresso | Esito osservato nel documento o nel registro di navigazione | PID principale |
|---|---|---|
| 18:47:35 chiusa | /send?phone=390000000000&text=prova, documento 10737418241 | 78012 |
| 18:47:45 visibile | /send con seconda, documento 10737418242 | 78012 |
| 18:47:50 nascosta | hidden true → false, /send con testo codificato completo, documento 10737418243 | 78012 |
| 18:47:54 tre di fila | fila0, fila1, fila2, documenti 10737418244–246 nella stessa scheda | 78012 dopo ciascuno |
| 18:47:57 percorso altro | Nessuna navigazione, resta fila2 | 78012 |
| 18:47:59 numero con lettera | Nessuna navigazione, resta fila2 | 78012 |
| 18:48:01 tre cifre | Nessuna navigazione, resta fila2 | 78012 |
| 18:48:03 testo di 4001 caratteri | Nessuna navigazione, resta fila2 | 78012 |
| 18:48:05 parametro url | Nessuna navigazione, resta fila2 | 78012 |
| 18:48:06 schema vuoto | Nessuna navigazione, resta fila2 | 78012 |

Tutti i 12 comandi hanno restituito 0. Dopo ciascuno `ps` ha trovato un solo processo principale, esclusi i processi contenuto, e zero dopo quit alle 18:48:09. Una finestra e una sola scheda, stessa identità in tutti i campioni. Sei cambi di indirizzo validi e nessuno nei sei rifiuti. L’osservatore HTTP talvolta annota due volte lo stesso indirizzo, mentre onLocationChange registra un solo nuovo documento per ciascun link valido.

**Scoperta.** Il 16/12 alle 18:43:38–18:44:09 la prima variante 0.6 ha misurato focus true nei tre stati, PID 76396, traccia `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/test1/Sessione di prova/Sierra Chat/Profilo/links.jsonl`. Nel giro delle 18:47:35–18:48:09 NSWorkspace.frontmostApplication era loginwindow, PID 434, focus false. Verificata la riapertura della finestra, non la precedenza visiva sul desktop sbloccato della build definitiva. Il richiamo da app visibile resta distinto da una prova in primo piano.

**Scoperta.** Decodifica con urllib.parse sul documento effettivo, `Caffè & tè` seguito da LF e 🐾. Un altro giro (18:46:04) ha mostrato il reindirizzamento del sito a /login/?next=%2Fsend sul medesimo dominio, mantenendo entrambi i parametri. L’accesso anonimo impedisce il controllo del campo messaggio. Gli identificativi di documento cambiano anche se la scheda è la stessa. Una bozza residente soltanto nella pagina e una chiamata potrebbero interrompersi. Nessuna misura di persistenza lato WhatsApp o continuità audio con account reale.

### Regressioni, profilo e pacchetto

**Scoperta.** Dal percorso `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti` con FF definito sopra.

| Prova | Risultato misurato |
|---|---|
| `node test-links.mjs`, 18:45:35 | 6 casi validi tra cui 8 e 15 cifre e 4000 emoji, 21 rifiuti, 2 eventi consumati. |
| `QA_BUILD=1 ./build.sh "$FF"`, poi `python3 qa-run.py "$(cat "/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/headpath")"`, 18:46:24–42 | Codice 0, 22 SC-PASS e SC-DONE in `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/head.log`. Una scheda, quattro barre ad altezza 0 sulla home, classificazione dominio corretta anche su HTTP e dominio imitativo, menu Chat e Notifiche, test contatore e preparazione avviso nativo senza banner. Avviso del sito su WebGL deprecato. |
| `python3 fixture.py "$FF"`, 18:46:42–18:47:03 | Codice 0. Dock 7 → 5 → vuoto, totale letto 0. `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/fixture.log`. |
| `python3 qa-background.py "$FF"` e avvio del binario di collaudo generato, 18:46:44–18:47:34 | Codice 0. Chiusura intercettata, 7 → 5 → 8 → vuoto da nascosta. Ripristino dello stesso documento, una finestra, nuova chiusura e uscita in background. `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/bgres`. |
| `stat -f '%Sp %Lp %Su %N'`, 18:48:21 | `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/test4/Sessione di prova/Sierra Chat/Profilo`, drwx------ 700 e utente locale. Il ramo di distribuzione di `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti/Launcher.m` continua a usare NSApplicationSupportDirectory e Sierra Chat/Profilo, quindi `/Users/luigimaisto/Library/Application Support/Sierra Chat/Profilo` per questo utente. Invariati umask, verifica proprietario, O_NOFOLLOW e lock F_GETLK. Il profilo reale non è stato aperto o ispezionato. |

**Scoperta.** Nel pacchetto delle 18:47:44–59, ottenuto con `./build.sh "$FF"` senza QA, confronto di tutte le voci di browser/omni.ja con la copia test4 alle 18:48:13 e 18:49:09, prima del ritiro della copia di prova. 4164 nomi identici. Solo browser.js ha in coda test-links.js nella prova. A livello di bundle variano launcher con deviazione profilo, qa.js, omni.ja e CodeResources. Identici motore, moduli Sierra, gestore, plist e libreria. La release non scrive links.jsonl. Nessuna prova del binario di distribuzione su un profilo reale.

```sh
cd "/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti"
FF="/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/sierra-build-7UyIsp/Sierra Chat.app/Contents/Helpers/Firefox.app"
BUILD="$(./build.sh "$FF")"
ditto -c -k --norsrc --noextattr --keepParent "$BUILD/Sierra Chat.app" "$BUILD/Sierra-Chat-0.6.zip"
ZIP="/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra-Chat-0.6.zip"
unzip -tq "$ZIP"
DEST="$(mktemp -d)"
ditto -x -k "$ZIP" "$DEST"
codesign --verify --deep --strict --all-architectures --verbose=1 "$DEST/Sierra Chat.app"
find "$DEST/Sierra Chat.app" \( -iname '*crashreporter*' -o -iname '*minidump*' -o -iname '*pingsender*' -o -iname '*profilo*' -o -name qa.js \)
diff -qr "/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra Chat.app" "$DEST/Sierra Chat.app"
```

**Scoperta.** Archivio fornito testato fra le 18:49:26 e le 18:49:30. `unzip -tq` senza errori, find senza risultati, diff senza differenze di contenuto. `codesign` sulla build iniziale, sull’estrazione di controllo e su `/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/sierra06-X0n8hu/dal-progetto/Sierra Chat.app` estratta dallo ZIP consegnato, esito 0, valid on disk e requisiti soddisfatti. Riconferma alle 18:53:19. Firma locale ad hoc, priva di notarizzazione.

**Scoperta.** `codesign --verify --deep --strict --all-architectures "/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra Chat.app"` fallisce sulla copia espansa del Desktop. `xattr -r` ha rilevato com.apple.FinderInfo sul bundle, su Contents/MacOS/plugin-container.app e su Contents/Resources/res/MainMenu.nib, insieme a metadati File Provider. I tre attributi sono ricomparsi dopo la rimozione mirata sui soli oggetti appena generati. Senza --strict la firma è valida, controllo distinto. Nessun intervento sulle impostazioni di sincronizzazione. Consegnare lo ZIP ed estrarlo in una cartella locale fuori dalla sincronizzazione.

## File rispetto alla base

Rilettura del 16/12/2026 alle 18:54:10 con hashlib.md5 sui byte di ogni file. Le righe sono percorsi relativi alle due directory assolute indicate per ciascuna tabella. Trattino per assenza. Registro escluso dalla propria impronta. ZIP nuovo indicato in testa.

### Sorgenti completi

0.5 `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.5 - sorgenti/` · 0.6 `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - sorgenti/`. Manifesto della 0.6 alle 18:47:44 e 18:48:49 con `find . -type f -exec md5 {} + | LC_ALL=C sort`, stesso MD5 `f8ef2d3642bdde9aa3a447c4a1e7afd6`. Nuovi modulo di ingresso e due test. Cambiano packaging, avvio, preferenze, interfaccia, collaudi e guida.

| File | MD5 0.5 | MD5 0.6 |
|---|---|---|
| `Background.m` | 0a8429d195ab267dfccb9ae9368532c4 | 0a8429d195ab267dfccb9ae9368532c4 |
| `Icon.m` | 63df2e5be59c37a03428ab0d3bb404bc | 63df2e5be59c37a03428ab0d3bb404bc |
| `LEGGIMI.md` | 7d83e9f52f4a6b42740229ad3217e87f | a8991d7e4d46234356adbcb0d939f4d2 |
| `Launcher.m` | bf8424c35dbd4fb80332074b10371af2 | 9e8a536169c35f6d8c85a10d2fa44386 |
| `SierraBackground.sys.mjs` | 2bc960398211520bb9d4b95bc38767c2 | 2bc960398211520bb9d4b95bc38767c2 |
| `SierraCounts.sys.mjs` | d219395ba96fdb51f06e220e589cd144 | d219395ba96fdb51f06e220e589cd144 |
| `SierraDesktop.sys.mjs` | 90266b570249b94bffacfab2ef155e2f | 90266b570249b94bffacfab2ef155e2f |
| `SierraLinks.sys.mjs` | — | bc9bc48d95a464e67c33325212b811a6 |
| `SierraUnreadChild.sys.mjs` | 92cf7093123340765ccb4e7397ed11c6 | 92cf7093123340765ccb4e7397ed11c6 |
| `build.sh` | dbebcefb06d56dd073eb2f4fd6c321e2 | d135b21ae945c2ace01c2aa1b1a0080a |
| `defaults.js` | 1a1653d27c3c50b9a3a6d389b483c72d | 43c125d062d43d7e907cdfc30d57f028 |
| `fixture.py` | 4fd9c7ddca20dece7512f171748bf212 | 4fd9c7ddca20dece7512f171748bf212 |
| `menu.xml` | b12035e3694c2c4b68b68458ee07c9a8 | b12035e3694c2c4b68b68458ee07c9a8 |
| `notifications.xml` | bc0c915c7843fec56ceeeb5091de1449 | bc0c915c7843fec56ceeeb5091de1449 |
| `package.py` | c412451021a18652e60a3b549f7e9b0a | e85da950f5ce1b829445cce6dd9c6b0f |
| `qa-background.py` | fd1e744df46819bbc3b59ea160a59973 | 63aa469c8f6ab6c8c621cb56359a27e5 |
| `qa-run.py` | bd99df1e89cd35b1505c10c1c825b954 | bd99df1e89cd35b1505c10c1c825b954 |
| `qa.js` | eb88690aa21577f3539f489fc70dc875 | eb88690aa21577f3539f489fc70dc875 |
| `shell.css` | 4f6eac36dcd008f227eb6122240a5232 | 4f6eac36dcd008f227eb6122240a5232 |
| `shell.js` | 35cab48e55ae7454e245634184332752 | 202b51665e0db2d693f121014366cfee |
| `test-background.js` | 3c94ac467ea30fe0b1892ceee0134192 | 3c94ac467ea30fe0b1892ceee0134192 |
| `test-banner.js` | 45cd15adcac513bbab89646d9bff3da6 | 45cd15adcac513bbab89646d9bff3da6 |
| `test-links.js` | — | de15ff59e5a78b6669eb5db66f3812a5 |
| `test-links.mjs` | — | f5c486ee5b2a67fd1a8836743da54554 |
| `test-notifications.js` | fba88915ff7ca9db07f0dd73eb33f5bd | fba88915ff7ca9db07f0dd73eb33f5bd |
| `test.js` | 157967e39fdc1f79cc419fcf36812ed8 | 1af2c5b86ec57206a5ee59cca7895683 |

### Differenze del pacchetto

0.5 `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat.app/` · 0.6 `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra Chat.app/`. Anche i file esclusi sono elencati. Il binario SierraChatCore è identico, MD5 6ae458684ff4ddaad72f5d9cf71623b0.

| File | MD5 0.5 | MD5 0.6 |
|---|---|---|
| `Contents/Info.plist` | a44e13de651d3f9683d31da73ac761ca | aaeec83a32be1cb79698666847b6183a |
| `Contents/MacOS/SierraChat` | 397a1a32cc04b14d5d20137982874047 | ffcc55a980a39c2d29b8c88f436e2e0c |
| `Contents/MacOS/crashreporter.app/Contents/Info.plist` | 0f9a5316edaf212108741aa6edbe757b | — |
| `Contents/MacOS/crashreporter.app/Contents/MacOS/crashreporter` | be3e6f91a86a0610a7b23772c7b7c2af | — |
| `Contents/MacOS/crashreporter.app/Contents/PkgInfo` | dbb6caac12adbc9458b1d38bc3f830c2 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/InfoPlist.strings` | c9698c76755a8d805e87498cee4b2e3c | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenu.nib/classes.nib` | e8fec081a726d4783ac90270a3cfd117 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenu.nib/info.nib` | ef54ce3227310c7f24feb73b52851a74 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenu.nib/keyedobjects.nib` | df4b256714e4c3e0f9ca375a563cfdcf | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenuRTL.nib/classes.nib` | e8fec081a726d4783ac90270a3cfd117 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenuRTL.nib/info.nib` | 439d23fcbec781f56ea51821db5fb598 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/English.lproj/MainMenuRTL.nib/keyedobjects.nib` | e47be9be74c8f32f6458499556a28b64 | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/crashreporter.icns` | deaf2b8f53682c12458f9e9f348bdaac | — |
| `Contents/MacOS/crashreporter.app/Contents/Resources/crashreporter.ini` | eb20c10878b2be505b0fd5a1ea6600dd | — |
| `Contents/MacOS/crashreporter.app/Contents/_CodeSignature/CodeResources` | 6a099974dd6dae2e696f9c3d05f1c2b0 | — |
| `Contents/MacOS/minidump-analyzer` | 10dd931954cbf5a7beb86cb41089bd82 | — |
| `Contents/MacOS/pingsender` | 5fcfa2a74d84418aada46efb1996c9c7 | — |
| `Contents/Resources/application.ini` | 398b415fc50ec7eabd2b5523ea26eb48 | e7c19a211c7d83f233d60e9af45069f7 |
| `Contents/Resources/browser/omni.ja` | b12fd16206bb1ab6bf6323ae5349f7c5 | e8a0c0576132518362e9ae2f9eabe90f |
| `Contents/Resources/defaults/pref/sierra.js` | 1a1653d27c3c50b9a3a6d389b483c72d | 43c125d062d43d7e907cdfc30d57f028 |
| `Contents/_CodeSignature/CodeResources` | facaad3c19fcad3b46ee4829711dee1e | 28fa9b90820fa4ee509b9e8f70d7bb33 |

## Errori propri, eccezioni e ripristino

- **Scoperta.** Il primo tentativo dal percorso temporaneo ha dato -10814, nessun destinatario. Ho provato con la copia nella cartella di collaudo. Un nome locale duplicato nella sonda impediva di compilare il modulo. L’ho corretto e aggiunto `node --check` sul modulo impacchettato. Prima della prova valida Launch Services ha selezionato una copia anteriore. Ho verificato il percorso di destinazione prima di inviare i link successivi. Nessun risultato dei tentativi difettosi è stato conteggiato come prova.
- **Scoperta.** Nel primo collaudo la proprietà errata enabled non misurava lo stato crash e la firma del listener non tracciava le navigazioni. Correzioni con crashReporterEnabled e onLocationChange. Nella variante test2 la navigazione diretta tramite loadURI ha lasciato la home. Ripristinato openTrustedLinkIn nella scheda corrente, poi rieseguiti i casi. Due avvii di controllo sono stati fermati dalle guardie per processo precedente ancora attivo e percorso di destinazione diverso, prima di rieseguire sul percorso corretto.
- **Scoperta.** Le copie QA riapparivano come gestori dopo lsregister -u. A prove finite ho azzerato gli schemi nelle sole sei copie temporanee sotto `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01` e le ho ritirate da Launch Services. Tentativo di rifirma della prima sonda ritirata rifiutato per FinderInfo. Queste copie diagnostiche sono dismesse. Per ripetere la prova ricostruire dai sorgenti. Alle 18:53:19 NSWorkspace indica `/Users/luigimaisto/Desktop/grooming-hub-web/Sierra Chat 0.6 - app/Sierra Chat.app` per lo schema. Nessuna modifica manuale delle preferenze predefinite. I log e i profili sintetici rimangono separati dalla consegna, senza dati del salone. Server locali terminati e nessuna scrittura sul gestionale.

## Integrazione del 16/12/2026 — primo piano dopo lo sblocco

**Scoperta. Riserva sul primo piano chiusa.** Dalle 19:07:47 alle 19:11:36 CET, stesso Mac con sessione sbloccata. Incarico e canone invariati. MD5 del registro prima dell’integrazione `018ef5f9de88da43a29a4fbf8c01679a`. Alle 19:08:10 e alle 19:11:35, `shasum -a 256` sullo ZIP in testa ha confermato l’impronta di consegna. Confronto della 0.5 e dei sorgenti 0.6 con i rispettivi manifesti senza differenze.

Ho usato direttamente `/private/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/sierra06-X0n8hu/dal-progetto/Sierra Chat.app`, estratta dallo ZIP consegnato, senza ricompilare, cambiare firma o inserire codice di test. `codesign --verify --deep --strict --all-architectures --verbose=1` riuscito prima e dopo. `diff -qr` con l’app espansa nella root non ha trovato differenze di contenuto. Solo il registro SC-01 è cambiato nel progetto.

### Metodo e comandi

Il destinatario esplicito `-a` circoscrive la prova alla copia verificata. La scelta automatica dello schema era già stata provata nel giro precedente. Ho verificato in anticipo il percorso restituito da NSFileManager con le stesse variabili di ambiente. All’avvio di ciascuna sessione HOME e CFFIXED_USER_HOME puntavano a una cartella temporanea vuota. I due profili sono sotto `/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/tmp.V0R3Q1OFCc`, rispettivamente in `prova/Library/Application Support/Sierra Chat/Profilo` e `freddo/Library/Application Support/Sierra Chat/Profilo`. Argomento -profile verificato con ps e permessi 0700 con stat. Per gli eventi a processo già attivo, open ha segnalato che le variabili non vengono reimpostate. È rimasto lo stesso profilo temporaneo.

```sh
B="/private/var/folders/xn/b238xffj6wlfjrs19fs5bryc0000gn/T/sierra06-X0n8hu/dal-progetto/Sierra Chat.app"
U='sierrachat://send?phone=390000000000&text='
H="$(mktemp -d)"
open --env "HOME=$H" --env "CFFIXED_USER_HOME=$H" -a "$B" "${U}prova"
# A finestra coperta, poi davanti e infine dopo il clic sul pulsante rosso
open -a "$B" "${U}riattiva"
open -a "$B" "${U}seconda"
open -a "$B" "${U}nascosta"
# Dopo Esci da Sierra Chat e verifica di assenza del processo
H="$(mktemp -d)"
open --env "HOME=$H" --env "CFFIXED_USER_HOME=$H" -a "$B" "${U}freddo"
```

Comandi equivalenti. Per ciascun caso ho incrociato NSWorkspace.frontmostApplication, stato active/hidden, prima finestra normale visibile di dimensioni superiori a 200 × 200 punti nella lista ordinata di Core Graphics, PID del proprietario e `ps`. NSWorkspace riportava -1 come PID, quindi il PID è quello di Core Graphics riscontrato in `ps`. Il campo onScreen della sonda iniziale, calcolato sul PID -1, non è utilizzato. In Computer Use ho controllato il focus sul documento WhatsApp e il parametro text. Le misure della finestra precedono l’ispezione dell’interfaccia.

| Stato e ora CET | Prova sulla 0.6 estratta | Risultato |
|---|---|---|
| Davanti, 19:09:52–55 | `seconda`, PID 81655 | Davanti prima del link e in tutti e 5 i campioni successivi. Focus sul documento /send corretto. |
| Nascosta, 19:10:15–19 | Clic sul pulsante rosso della finestra. Prima del link active=0, hidden=1 e ChatGPT davanti. Link `nascosta` | Già alle 19:10:16 active=1, hidden=0, prima finestra di Sierra Chat, stesso PID 81655. Confermato in 5 campioni e dal focus sul documento. |
| Chiusa, 19:11:01–09 | Nessuna istanza iniziale. Nuovo profilo e link `freddo` | Dalle 19:11:03 prima finestra di Sierra Chat, PID 82484, active=1 e hidden=0 in 9 campioni. Focus sul documento /send corretto. |
| Aggiuntiva, 19:09:43–46 | ChatGPT davanti e Sierra Chat aperta, link `riattiva` | Prima finestra di Sierra Chat in 5 campioni, PID 81655. |

**Scoperta.** In tutti i casi la finestra osservata misura 1280 × 844 punti. Un solo processo principale durante ciascuna prova. Le tracce locali sono in `/Users/luigimaisto/Documents/Codex/2026-12-16/v/work/sc01/focus/` nei file `front.log`, `hidden.log`, `cold3.log` e `again.log`. Durante la prima apertura la cronologia temporanea era bloccata. Dopo l’uscita ho verificato in sola lettura i soli URL sintetici di `places.sqlite` nei due profili, con riscontro in `ended-first.log` e `ended.log`. Ho annullato la richiesta associata a ⌘Q e usato il menu Esci. Nessun permesso di archiviazione concesso. Alle 19:11:35 nessuna istanza residua. Il sito ha mostrato il QR. Nessun accesso a un account e nessun messaggio inviato.

## Aperto e passo finale di Luigi

**Scoperta.** Serve la prova finale su Intel 10.13. Dal menu del Dock scegliere Esci sulla 0.5, conservarla a parte e aprire la 0.6 estratta dallo ZIP fuori dalle cartelle sincronizzate. Controllare che la sessione sia ancora collegata senza QR. Fermarsi in caso di QR inatteso. Prima della prova salvare eventuali bozze e concludere le chiamate. Sostituire il segnaposto con il proprio numero.

```sh
open 'sierrachat://send?phone=<il tuo numero>&text=prova'
```

Ripetere davanti, nascosta col pulsante rosso e chiusa con Esci. Verificare finestra davanti, chat con sé stessi, bozza “prova” integra e nessun invio. Se occorre tornare indietro, uscire dal Dock dalla 0.6 e riaprire la 0.5 con il profilo conservato. **Cosa non ti torna?**

## Ultima revisione e tempi

Prima consegna del 16/12/2026 alle 18:54:10 CET. Integrazione alle 19:12:21 CET dello stesso giorno dopo lo sblocco comunicato da Luigi. **Recuperi 0 · Passaggi richiesti a Luigi durante l’esecuzione 1** (richiesto lo sblocco per il focus, senza attendere per le verifiche indipendenti) **· Tempo aggiunto dalla prova mirata 155 secondi.** Il collaudo sull’iMac è il passo finale già previsto dall’incarico.
