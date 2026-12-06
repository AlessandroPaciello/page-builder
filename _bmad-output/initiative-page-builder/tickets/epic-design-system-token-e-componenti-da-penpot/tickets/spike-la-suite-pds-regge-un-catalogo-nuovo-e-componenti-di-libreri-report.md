---
type: spike-report
report_of: spike-la-suite-pds-regge-un-catalogo-nuovo-e-componenti-di-libreri.md
worktree: ~/page-builder-pds-test (branch test/pds-clean-slate, mai fuso)
status: review
---

# Report — spike 2.44: la suite pds regge un catalogo nuovo e componenti di libreria?

Aggiornato man mano. Sessione 1: 2026-12-06 (fasi 1–2). Sessione 2: 2026-12-06 (fase 3, verdetti e risposte).

## Pulizia

Worktree `~/page-builder-pds-test`, branch `test/pds-clean-slate`, da `develop` @ `dc6bb2b`.
Commit della pulizia: **`1580197`** (`test(pds): spike 2.44 — pulizia, catalogo vuoto e test su contratti di prova`).

### Esiti (prima di TB)

| Comando | Esito |
|---|---|
| `pnpm check-types` | verde (11/11 task) |
| `pnpm test` | verde (8/8 task): contracts 129, scripts 622 (+20 saltati, live), ui 29 (+2 saltati, vedi sotto), api 34, auth 11, db 8, domain 13, storybook 3 |
| `pnpm build` | verde (18/18 task); Storybook avvisa «No story files found» per il glob di `domains/` |
| `pnpm lint` (in più) | verde (7/7 task) |

### Cosa è stato fatto

- `packages/contracts`: tolti i 13 contratti di `src/components/` e le 2 sezioni (`accordion`, `carousel`); `COMPONENT_CONTRACTS` e `SECTION_DEFINITIONS` vuoti; tolti i 15 re-export per nome da `src/index.ts`.
- Storico azzerato: `SCHEMA_VERSION = 1`; `contracts.fingerprint.json` ha una sola voce, `"1"` = hash del catalogo vuoto (`{"components":[],"sections":[]}`). È una versione mai rilasciata: al primo contratto la skill la riscrive o alza a 2 (si osserva in CD). Il file senza voci (`{}`) avrebbe fatto fallire `schema-version.test` («Manca la voce 1»).
- `packages/ui/src/domains`: tolti i 9 componenti (33 file). `index.ts` era già `export {}` e `index.test.ts` già si aspettava il vuoto: nessun cambio.
- `packages/tokens`: tolto `themes/brand-ocean.css` (la cartella `themes/` sparisce). `theme.css` resta finché TB non lo riscrive.
- `packages/ui/src/editor` e `apps/web` non toccati: non importano né i domini né i contratti.
- **Codice di pds invariato**: tutte le modifiche sono in test, fixture, registri e catalogo.

### Test riscritti

- `packages/scripts/tests/fixtures/contracts.ts` (nuovo): copie di prova di badge, input, chip, option, checkbox, multiselect-trigger, multiselect-panel, multiselect e della sezione carousel, con `FIXTURE_CONTRACTS` / `FIXTURE_SECTIONS`. Le fixture `components.ts` e `sections.ts` e i test che importavano contratti veri ora importano da qui.
- Registri di default sostituiti nei test: `planGroupVariants` riceve `{ contracts: FIXTURE_CONTRACTS }` tramite un wrapper locale (`core/` e `penpot/group-variants.test.ts`); `createPdsServer` riceve `sections: FIXTURE_SECTIONS` (`server.test.ts`); `verify.test` e `generate.test` usano `FIXTURE_CONTRACTS` al posto di `COMPONENT_CONTRACTS`.
- `packages/contracts`: `components.test.ts` ridotto al controllo registry↔`src/components/` (che ora tollera la cartella assente) e a `contractId`/`propsSchema` su un contratto di prova; `section.test.ts` con contratti e sezione di prova locali passati a `validateSectionDefinition`, più l'elenco scritto a mano `SECTION_DEFINITIONS = {}`; `classifier.test.ts` tiene solo le iterazioni sul registry vero e i fail-safe, i casi structure/content passano a `classifier-fixture.test.ts` con `vi.mock` del registry.
- `packages/ui`: `stories-axe.test.tsx` («almeno una story `@generated`») e `theme-contrast.test.ts` («almeno una variante») sono `it.skipIf` sul catalogo vuoto; `theme-contrast` tollera `themes/` assente. Sono i 2 test saltati in ui.

### Quanto era legato ai contratti reali (dato per la portabilità)

Misurato togliendo i contratti **prima** di riscrivere i test (baseline: contracts 150, scripts 622, ui 71).

| Package | Test legati ai contratti reali |
|---|---|
| `packages/scripts` | **151** rossi su 642, in 8 file: generate 37, verify 35, core/group-variants 24, server 16, sections 15, penpot/group-variants 12, build-order 10, generated-output 2 |
| `packages/contracts` | **46**: `components.test` (20) e `section.test` (24) non si caricano più, 2 rossi in `classifier.test` |
| `packages/ui` | **48**: 46 spariti con i componenti (i loro test e i casi axe per story) + 2 gate rossi (axe, contrasto) |
| **Totale** | **245** test |

Punti del codice legati al catalogo reale (esclusi i file del catalogo stesso):

| Tipo | Punti |
|---|---|
| Registri come default (iniettabili) | `scripts/src/core/verify.ts:1068-1069`, `core/build-order.ts:30-31` e `:70-71`, `core/group-variants.ts:233`, `server/server.ts:126`, `contracts/src/section.ts:94` — **8 punti in 5 file** |
| Registri letti senza seam (non iniettabili) | `contracts/src/classifier.ts:5-6` (`classifyField`), `scripts/src/core/rendering.ts:44-54` (`RENDERING_AXES`: assi di rendering di 6 contratti reali, letti da verify, generate e group-variants) — **2 punti** |
| Percorsi fissi | `scripts/src/shared/paths.ts:23` (tokens), `core/generate.ts:30` (`DOMAINS_DIR`), confine di `server/write-changes.ts` su `packages/ui/src/domains/` — **3 punti** |
| Catalogo | 13 + 2 file di contratto, `registry.ts`, `index.ts` (15 export), `schema-version.ts`, `contracts.fingerprint.json` |

### Note di ambiente (non pds)

- Il worktree non aveva `node_modules` né `apps/web/.env`. `.env` creato da `.env.example` (gitignored, solo nel worktree), con `BETTER_AUTH_SECRET` casuale generato localmente: con il valore vuoto dell'esempio falliscono `web:build` e il test d'integrazione di `@app/auth`.
- `DATABASE_URL` di `.env.example` punta al Postgres di sviluppo del devcontainer: il test d'integrazione di auth ha creato e cancellato lì utenti `test-auth-role-` (come fa `pnpm test` su develop). Verificato: nessun residuo.
- `gitleaks` non è installato nel container: l'hook pre-commit passa senza controllare. Il branch non si pubblica, nessun impatto.

## Flusso

_Da compilare nella fase 2: una riga per voce (TB, DC, CD, VC, GC, AC, GA) e componente (StatusPill, TicketCard, LinkedCard), con attriti, workaround e problemi del plugin, e l'esito di GA._

| Voce | Componente | Esito | Attriti / workaround / plugin |
|---|---|---|---|
| TB | (tema, tutti) | **fatto** — file Penpot "Desgign system Bmad UI": set `tailwind` 383 token e `semantic` 15, attivi, 0 temi; verifica nome per nome e valore per valore contro `tokens_from_css`: 0 mancanti, 0 in più, 0 diversi; i 15 ruoli si risolvono sulla palette wf | Kit `penpot-foundations` non installato: procedura della reference con `execute_code` (5 blocchi da 80 token + 1 per `semantic`), nessun errore di `addToken` (array di `fontFamilies` e `shadow` accettati così come li dà il tool). Il seme vive in un file ma `tokens_from_css` vuole la stringa CSS: va incollata nella chiamata (attrito per semi lunghi). `library.connected` del plugin elenca il file stesso e librerie non collegate: dato inaffidabile, pds non lo usa. Nessun problema di connessione. |
| DC | StatusPill (celle) | **celle fatte, raggruppamento bloccato** — 7 celle `StatusPill / status=<valore>` sulla Page 1, parti `icon` + `label`, 12 token sul contenitore e 4 per testo, tutte verificate (0 legami mancanti); export approvato sulla prima cella | **Plugin:** `applyToken(spacing.1, [paddingTop, paddingBottom, columnGap])` applica il padding ma lascia il gap a 0 pur risultando legato; riapplicare il token *toglie* il legame (comportamento a interruttore). Workaround: impostare `flex.columnGap` e poi legare il token. Subito dopo la creazione le dimensioni lette sono sbagliate (22×9, 100×100): il flex si calcola dopo, va riletto. `export_shape` della pagina intera fallisce (timeout del server di export su un SVG vuoto): export cella per cella. **pds:** (1) la strada «dal design» non chiude su un catalogo senza contratto: `group_variants` calcola la matrice dal contratto (`resolveContract` lancia «nessun contratto»), mentre CD vuole un container già raggruppato (si ferma sulle celle sciolte) → stallo; (2) `group_variants` cerca le celle tra `library.local.components` (componenti principali), ma `draw-component.md` non dice di rendere componente ogni cella: le board appena disegnate non si trovano. |
| CD | StatusPill | **fatto (aggiramento)** — `status-pill@1` (asse `status` 7 valori, default `backlog`; field `label`) ricavato dai nomi delle celle, non da `describe_component`; `SCHEMA_VERSION` 1 → 2, voce `"2"` aggiunta (la `"1"` del catalogo vuoto resta); contracts 131 verdi, check-types e lint verdi; commit worktree `7b350c0` | Aggiramento dello stallo P10: CD prima del raggruppamento. Prima, le 7 board rese componenti (`createComponent`): Penpot legge `StatusPill / …` come path e rinomina l'istanza principale in `StatusPill / StatusPill / status=…`; rinominata a mano in `StatusPill / status=…` (attrito, P14). La skill è ambigua su versione mai rilasciata: «+1» (passo 3) o «si riscrive» (passo 4); scelto +1. Per una libreria l'etichetta derivata dallo stato sarebbe naturale, ma il contratto non esprime default per valore d'asse: `label` è un field obbligatorio (input per la risposta (a)). |
| DC | StatusPill (raggruppamento) | **fatto** — `group_variants {status-pill}` → `raggruppato`: un container `StatusPill`, proprietà `status`, 7 varianti, nessun `variantError`, token intatti (12 + 4 + 4 per cella); `verify_component`: solo il blocco atteso «manca il contratto» (plugin data, a VC) | File Penpot duplicato prima (Penpot 2.18.3 < 2.20). Server `pds` riavviato per caricare il contratto (non ricarica, P15). Server del worktree verificato con una sonda senza scrittura: `group_variants` su un nome inesistente elenca i contratti del server (`[status-pill]`). |
| VC | StatusPill | **fatto** — `contract = status-pill@1` sul container; poi 21 domande = 3 decisioni × 7 celle (`overflow` = `visible` sulla radice, `part` = `icon`, `part` = `label`), 21 scritture confermate; rilettura con `describe_component` ok; `verify_component`: **0 finding** | Il nucleo ripete la stessa domanda per ogni cella (21 per 3 decisioni): la skill le raggruppa, ma l'elenco grezzo è lungo. La domanda `overflow` nasce dal *clip* di default delle board Penpot, non da una scelta del designer. |
| ET (aggiunta) | tema | **fatto** — `extract_theme {fontsource}` → `theme.css`, `tokens.generated.ts`, `fonts.css` nel worktree; pacchetti `@fontsource/inter-tight` e `@fontsource/roboto-mono` installati (scelta dell'utente); test di stile 16 verdi + 1 saltato; check-types, test e lint del repo verdi; commit `72dc9c2` | **Voce non prevista dal flusso del ticket ma necessaria**: senza, GC genera classi su un tema diverso. **pds:** `fonts.css` importa ogni peso dei token `font-weight.*` per ogni famiglia senza guardare i pesi del pacchetto: `@fontsource/roboto-mono/800.css` non esiste e il CSS non compila (7 test rossi). Workaround: tolti in Penpot `font-weight.extrabold/black` e ET rifatto. **Gate legato al tema di page-builder:** `fonts.test` voleva `Inter`, `theme-contrast` voleva `destructive` e ≥ 8 coppie, `theme-in-css` vuole i ruoli che usa l'editor (`popover`, `popover-foreground`) e `--opacity-disabled`: il tema di un altro prodotto deve fornire i ruoli dell'editor. Workaround: due asserzioni rese neutre (Inter, destructive) e seme esteso con popover, destructive (red-600 del default) e `opacity.disabled`. **Asimmetria TB/ET:** `tokens_from_css` non produce token `opacity` («nessun tipo di token»), `extract_theme` sì: `opacity.disabled` creato a mano in Penpot. TB «aggiungi i mancanti» rimetterebbe `font-weight.extrabold/black` (arrivano dal default di Tailwind): saltati di proposito. Il client OpenChamber ha riscritto `opencode.json` al riavvio del server (non committato). |
| GC | StatusPill | **generato** — `build_order` → `[status-pill]`; `generate_component` crea `StatusPill.styles.ts` e `.stories.tsx` (`@generated`, 7 story) e lo scaffold `StatusPill.tsx`; nessun finding né suggerimento; test ui 33 verdi (axe compreso), check-types e lint verdi; commit `df7f162` | **Fedeltà persa senza avviso:** (1) il glifo del layer `icon` (testo fisso diverso per cella) non arriva nel codice: `<span data-slot="icon" />` vuoto → lo stato si distingue solo per colore, e il gate axe non lo vede; (2) `textDecoration: line-through` della cella `dropped` non produce classi; (3) le story usano `label: "label"` invece del testo delle celle. **Semantica:** il layer `label` diventa l'elemento `<label>` (indizio dal nome in `ELEMENT_HINTS`), sbagliato fuori da un form; la domanda `element` vale solo per i titoli. |
| GC (TSX) | StatusPill | **fatto** — giudizio in Storybook (porta 6007): icona mancante, pillola larga tutto il contenitore. Su richiesta dell'utente, nel TSX dello sviluppatore: icone Lucide per stato (`Circle`, `CircleDot`, `Contrast`, `Eye`, `CircleCheck`, `Ban`, `CircleX`; `lucide-react` già dipendenza di `packages/ui`), `inline-flex`, `span` al posto di `label`, `line-through` su `dropped`; `StatusPill.test.tsx` (5 test, axe compreso); `verify_component` 0 finding; commit worktree | pds non ha un canale per le icone: il nucleo conosce testo, immagine e board, un vettore/SVG in Penpot non produce niente (R3 «asset» non implementato) → l'icona vive nel TSX e il glifo resta in Penpot solo come riferimento. **Generatore:** il dimensionamento hug della radice diventa `flex` (larghezza piena), non `inline-flex`/`w-fit` (P26). |
| AC | StatusPill | **fatto** — decisione dell'utente: stati a colori (convenzione grigio → azzurro → ambra → viola → verde, rosso pieno per «bloccato», spento per «abbandonato»). In Penpot 14 token semantici `color.status-<stato>` / `-foreground` (riferimenti alle tinte Tailwind 100/800; blocked `red.600`/`white`), bordi legati alle primitive 300; ET (14 variabili nuove; contrasto verificato dal gate sulle 7 coppie nuove); nuovi legami sulle 7 celle (plugin data intatti, `verify_component` 0 finding); `generate_component` aggiorna solo `StatusPill.styles.ts` (solo classi di colore), `StatusPill.tsx` identico (`git diff --exit-code` = 0); test ui 26 verdi; commit `98f2cb0` | La strada AC funziona come descritta: cambio di aspetto in Penpot → solo `styles.ts`, il TSX con le icone non si tocca. Nominare i token `X` / `X-foreground` fa entrare le coppie nel gate di contrasto senza altro lavoro. Attrito: dopo `applyToken` 3 celle su 7 risultavano ancora coi token vecchi; rilette dopo, erano a posto (asincrono: rileggere, non riapplicare — riapplicare lo stesso token toglie il legame). Lo stile di bmad-ui non era deciso (`DESIGN.md` vuoto): la palette di stato è una decisione di design presa qui, da riportare in bmad-ui. |
| DC | Badge, Button | **fatto** — una cella ciascuno, senza `/` nel nome (nessun asse): Badge (`label`; `color.secondary`, `font.mono`, `text.small`, `radius.sm`, padding 4/8 al posto di 2/6) e Button (`label` sottolineato + `icon` «→» di riferimento; `text.body`, `font-weight.semibold`, `radius.md`, padding 8/12, gap 4); resi componenti: nessun path (nome senza `/`) | Gap impostato prima del token: nessun problema. Le dimensioni lette subito dopo la creazione sono di nuovo quelle pre-flex (30×17): rileggere. |
| CD | Badge, Button | **fatto, senza aggiramento** — `describe_component` legge le celle senza varianti direttamente: per un componente senza assi la strada dal design funziona (lo stallo P10 riguarda solo i componenti con assi). `badge@1` (`label`), `button@1` (`label`, `href` `z.string().optional()`: percorsi interni, non solo URL assoluti come suggerirebbe `z.url()`); `SCHEMA_VERSION` 3; contracts 133 verdi; commit `7ed1559` | Riavvio del server per caricare i contratti (P15). |
| VC | Badge, Button | **fatto** — `contract` scritto; domande `overflow` (visible) e `part` (`label`, `icon`); 5 scritture confermate; 0 finding; `build_order` → `[badge, button]` | — |
| GC | Badge, Button | **fatto** — 6 file generati, nessun finding; TSX su richiesta: Badge `inline-flex` + `span`; Button `<a href>` con `href`, `<button type="button">` senza, `ArrowRight` Lucide decorativa, `underline` ripristinato, `inline-flex`; `Badge.test.tsx` e `Button.test.tsx` (7 test, axe compreso); test ui 19 verdi nei domini, check-types e lint verdi; `verify_component` 0 finding; commit `009560f` | Generatore: di nuovo `flex` (P26), `<label>` (P23), `underline` perso (P22), icona vuota (P21). Nuovi: `href` del contratto destrutturato ma non usato nello scaffold, `<label>` dentro `<button>` (HTML non valido, axe non lo rileva), `<button>` senza `type` (default `submit` in un form). |
| DC | TicketCard | **fatto** — una cella, istanze collegate: Badge (issue), StatusPill `in-progress`, Badge ×2 (tag); `head` fill + space-between; larghezza hug (260 del wireframe non è sulla scala); resa componente | Le istanze si creano con `component.instance()` e il testo d'esempio si cambia sul layer `label` dell'istanza: nessun problema. |
| CD | TicketCard | **fatto, senza aggiramento** — `ticket-card@1` (ticketId, issue, heading, status enum, statusLabel, tags `string[]`, note facoltativo); `SCHEMA_VERSION` 4; contracts 135 verdi; commit `4cd9364` | `status` ripete i 7 valori dell'asse di `status-pill`: un contratto non può riferirsi all'asse di un altro (test di parità aggiunto). |
| DC | LinkedCard (celle) | **fatto** — 2 celle `LinkedCard / linked=true|false` (caption, position, riga `states` con StatusPill in-progress + blocked, message, istanza Button), bordo `wf-accent` 1px (2px del wireframe senza token); rese componenti con rinomina dell'istanza principale (P14) | **Asse dai dati:** «collegata / nessun ticket» per la skill è un asse di rendering, ma si dichiara solo in `RENDERING_AXES` (codice di pds, P1): un componente nuovo non può averne uno senza cambiare pds → usato come asse `option` `linked` (decisione dell'utente). |
| CD | LinkedCard | **fatto (aggiramento P10)** — `linked-card@1` dai nomi delle celle: asse `linked`, field caption, actionLabel e facoltativi i field dei layer presenti in una sola cella; `blocked` boolean default false; `SCHEMA_VERSION` 5; contracts 138 verdi | Il contratto non esprime «obbligatorio se `linked=true`»: con un asse dai dati metà dei field diventano facoltativi (per una libreria sarebbe un'unione discriminata). `status` ripetuto per la terza volta. |
| DC | LinkedCard (raggruppamento) | **fatto** — dopo il riavvio del server (sonda: `[badge, button, linked-card, status-pill, ticket-card]`), `group_variants {linked-card}` → `raggruppato`, asse `linked`, 2 varianti, nessun `variantError`, token intatti | — |
| VC | TicketCard, LinkedCard | **fatto** — `contract` su entrambe; 21 domande (2 `overflow`, 13 `part`, raggruppate per layer) + 4 nate dalle risposte (`head`: `fillInHugH=fill`, `overflow=visible`; secondo `tag`: `repeat=lista`; `heading`: `element=h3`) + `when=blocked` sulla parte `blocked` (decisione dell'utente); 0 finding; `build_order` → `badge, button, status-pill, linked-card, ticket-card` | La domanda `part` dà come alternativa solo `ignora`, che su una riga (`head`, `meta`, `states`) fa perdere il layout dei figli: l'utente l'aveva scelto e ha confermato le chiavi dopo l'avviso → la conseguenza di `ignora` su un contenitore va detta nella domanda. Lettura dei layer: dentro un componente principale `isComponentInstance()` è vero anche per board normali; le istanze si riconoscono dal componente d'origine. |
| GC | TicketCard, LinkedCard | **fatto** — 6 file generati, 0 finding; `when` reso (`{blocked ? … : null}`), `element=h3`, `fillInHugH` (`self-stretch`), varianti delle istanze annidate (`ticketCardInstances`, `linkedCardInstances`). TSX su richiesta: passaggio dei field ai figli, `tags.map`, parti di LinkedCard condizionate da `linked` e nell'ordine del disegno, field facoltativi resi solo se presenti, `href` al Button; `TicketCard.test.tsx` e `LinkedCard.test.tsx` (8 test, axe compreso); `verify_component` 0 finding sui 5 componenti; commit `b93783c` | **Composizioni:** (1) le istanze ricevono `label={"label"}` e i field della composizione non arrivano ai figli (la skill lo lascia al TSX, lo scaffold non li collega neppure dove il nome coincide); (2) `repeat=lista` dà `Array.from({ length: 2 })` invece di `.map` sul field: il nucleo lega il field alla parte omonima, e la parte `tag` ≠ field `tags` (P29); (3) le parti presenti in una sola variante (`position`, `states`, `message`) si rendono in tutte le varianti, senza `hidden` né condizione, e l'ordine delle parti è l'unione delle celle (`message` dopo `action`) (P30); (4) field facoltativi resi come span vuoti. Le card restano `flex` (larghe come il contenitore): differenza da Penpot (hug) accettata per una card in elenco. |
| GA | tutti | **verde** — `pnpm check-types` (11/11), `pnpm test` (8/8: contracts 138, scripts 622 +20 saltati, ui 65 +1 saltato — axe sulle 12 story `@generated` dei 5 componenti —, api 34, auth 11, db 8, domain 13, storybook 3); in più `pnpm lint` (7/7) e `pnpm build` (18/18, Storybook senza più «No story files found»). Story in Storybook (porta 6007): StatusPill ×7, Badge, Button, TicketCard, LinkedCard ×2 | **Da dire chiaramente:** GA è verde anche grazie a due asserzioni del gate rese neutre sul tema durante ET (`fonts.test` «Inter», `theme-contrast` «destructive») e ai due `skipIf` della pulizia; la skill dice «non modifichi i test per far passare GA». Erano asserzioni sul tema di page-builder, non sul gate (P18), modificate con l'ok dell'utente e annotate. Le story `@generated` usano testi segnaposto («label», «ticketId»): axe le passa, ma come documentazione della libreria valgono poco (P24). |
| Giudizio | tutti | **in corso** — TicketCard approvata (larghezza fluida da decidere); su richiesta dell'utente, story scritte a mano `*.penpot.stories.tsx` (titolo «Domains/<Comp> (Penpot)») con i testi, le varianti annidate e le larghezze delle celle lette da Penpot; `href` d'esempio (un link non si disegna); test ui 75 verdi, smoke delle story compreso; commit `a563177` | **Il lettore non porta il testo dei layer:** la `Lettura` di `describe_component` ha nome, tipo, token, stile e misure, non `characters` → il generatore non potrebbe usare i valori di Penpot nemmeno volendo (P24 tocca lettore e generatore). Le story a mano sono copie statiche: non seguono un cambio in Penpot. In Penpot il titolo della TicketCard risultava «alto» (non scritto da questa sessione: solo `element=h3` su quel layer); l'utente ha deciso di tenerlo. |
| Giudizio | TicketCard | **corretto** — a 240 px la riga meta (216 px esatti in Penpot) nel browser è 1–2 px più larga: gli elementi si restringono e il testo va a capo dentro pillola e badge. Nel TSX su richiesta: `shrink-0` + `whitespace-nowrap` su StatusPill e Badge, `flex-wrap` sulla riga meta; 3 test; test ui dei domini 32 verdi; `verify_component` 0 finding; commit `869c226` | Il generatore non traduce un testo `auto-width` di Penpot (che non va mai a capo) in `whitespace-nowrap`, né un'istanza hug dentro una riga in `shrink-0` (P35). |
| Giudizio | story | **aggiustato** — l'utente vuole i valori di Penpot nelle story del componente, non in un gruppo a parte: i file a mano `*.penpot.stories.tsx` ora hanno lo stesso titolo del componente (`Domains/<Comp>`), con story `Penpot`, `<Stato>Penpot`, `CollegataPenpot`, `NessunTicketPenpot` accanto a quelle `@generated` (Storybook accetta due file con lo stesso titolo se gli id non collidono); smoke delle story 24 verdi; build di Storybook verde; commit `633ba2e` | Le story `@generated` non si possono correggere a mano (hash, blocco di GA, rigenerazione): nello stesso gruppo convivono la story generata con i segnaposto e quella a mano con i valori di Penpot. La soluzione vera è l'entry P24 (lettore + generatore); dopo, i file a mano si tolgono. |
| Giudizio | story (definitivo) | **fatto** — decisione dell'utente: in Storybook una sola serie di story per componente, con i valori di Penpot e nomi semplici (TicketCard `Default`; LinkedCard `Collegata`, `NessunTicket`; StatusPill `Backlog`…`Dropped`; Badge e Button `Default`). `apps/storybook/.storybook/main.ts` mostra nei domini solo `*.penpot.stories.tsx`; `main.test.ts` adattato (la parità esclude le story `@generated` dei domini; test nuovo: ogni componente con una story generata ha la sua story Penpot). GA: check-types, test (ui 78 +1, storybook 4), lint verdi; commit `26ea637` | Seconda modifica a un test di controllo (dopo quelli del tema), nel worktree e annotata. Le story `@generated` restano su disco e nel gate axe ma nessuno le guarda: **le story che il designer vuole vedere non sono quelle che pds genera**. Con l'entry P24 la configurazione tornerebbe quella originale e i file a mano si toglierebbero. Un componente senza file `.penpot.stories.tsx` sparirebbe da Storybook: lo impedisce il test nuovo. |
| MS→AC | TicketCard | **fatto** — giudizio dell'utente: con il `flex-wrap` provvisorio i badge andati a capo erano attaccati alla pillola (gap verticale 0). Scelta dell'utente: riga dedicata ai tag. In Penpot: board `tags` (flex row, **wrap**, gap 4×4 `spacing.1`) sotto `meta`, i due Badge spostati con i plugin data intatti; VC: `part=tags`; AC: `styles.ts` riceve `tags: cva("flex flex-row flex-wrap gap-x-1 gap-y-1 items-center")`, TSX identico, un suggerimento `aggiunta` applicato su richiesta (riga `tags` con `.map`, assente senza tag; tolto il `flex-wrap` provvisorio da `meta`); test ui dei domini 33 verdi; `verify_component` 0 finding; commit `95773f9` | **pds traduce il wrap di Penpot** (`flex-wrap` + `gap-y`): il comportamento ora viene dal disegno, non dal TSX. Il suggerimento di struttura è utile ma generico (`<div … />` vuoto, senza il `.map` della lista). **Plugin:** `insertChild(indice)` dentro un flex mette il figlio in cima (gli indici dei figli dei flex sono al contrario); `setParentIndex(1)` lo porta al penultimo posto. Il titolo della TicketCard in Penpot è tornato «Pannello proprietà del blocco» (non da questa sessione): story aggiornata. Passo MS (`pds-design`) saltato: il cambio è di struttura in Penpot senza effetti sul contratto (`tags` resta `string[]`). |

### Preparazione (prima di TB)

- **File Penpot.** La prima proposta era una pagina "08 Desgin system" dentro "Bmad ui": scartata, perché pds legge la library dell'intero file (31 componenti wireframe, con `StatusPill` e `LinkedCard` omonimi dei componenti dello spike → «Più componenti rispondono») e TB scriverebbe i token in "Bmad ui". Serve un **file** nuovo. Attrito: la differenza pagina/file non è evidente a chi lavora in Penpot, e la skill non la controlla (legge `penpot.currentFile` ma non avvisa se il file ha già componenti omonimi).
- **Riferimento letto da "Bmad ui"** (sola lettura, prima di passare al file nuovo): palette `wf/*`, tipografie `wf/*`, StatusPill (asse `Stato`: backlog, ready, in-progress, review, done, blocked, dropped), TicketCard (senza varianti), LinkedCard (asse `Stato`: collegata, nessun-ticket). TicketCard annida **Badge**; LinkedCard annida **Button** e StatusPill: le istanze annidate richiedono contratti e componenti generati, quindi il perimetro reale è di 5 componenti (o Badge/Button si appiattiscono) — da decidere in DC.
- **Seme del tema** (approvato 2026-12-06): `spike-2.44/seed-bmad-ui.css` nel worktree (commit `d4b8277`). Primitive `--color-wf-*`; ruoli shadcn mappati sulla palette; `muted-foreground` = wf-text #4A4A4A e non wf-muted #8A8A8A (3,45:1 sul bianco, sotto il pavimento 4,5:1 del gate); font Inter Tight (i testi disegnati; le tipografie dicono "Inter") e Roboto Mono; scala del testo `micro/small/caption/body/heading/title` = 10/11/12/13/15/22 px; nessun `destructive`. `tokens_from_css`: 2 set (`tailwind` 383, `semantic` 15), 0 temi.
- **Server pds.** Due processi `pds` attivi (develop e worktree), figli dello stesso opencode: dai processi non si distingue quale serve la sessione. Verifica certa prevista prima della prima scrittura nel repo (GC): dopo CD solo il server del worktree conosce il contratto nuovo. Il server non ricarica i contratti (spike già aperto «il server pds deve ricaricare i contratti cambiati»): dopo ogni CD va riavviato.

### Stato a fine sessione 1 (2026-12-06)

- Fase 2 chiusa: flusso completo sui 5 componenti (StatusPill, Badge, Button, TicketCard, LinkedCard), ET aggiunto; GA verde; story in Storybook con i valori di Penpot. Ultimo commit del worktree: `26ea637`.
- Decisioni dell'utente prese in sessione (da riportare come `Decision:` in fase 3 se rilevanti): perimetro a 5 componenti; stati di StatusPill a colori (token `status-*`); icone Lucide nel TSX; card fluide (prendono la larghezza dal contenitore, non hug come in Penpot); asse `linked` come `option`; story di Storybook con i valori di Penpot.
- Prossimo passo: fase 3 (verdetti, entry tramite Sofia, risposte (a) e (b), confronto con i plan di 2.29 e 2.30).

## Osservazioni

Verdetti della fase 3 (sessione 2, 2026-12-06), approvati dall'utente. *Bug pds* → entry dell'epica 2 prima della 2.38; *libreria* → `initiative-design-system`; *si accetta* con il motivo. P36–P42 sono osservazioni della tabella Flusso che non avevano un numero.

### Entry nell'epica 2

| Entry | Titolo | Osservazioni |
|---|---|---|
| 2.45 | Strada dal design: un componente nuovo con assi non si raggruppa senza contratto | P10 |
| 2.46 | Gli assi di rendering si dichiarano senza modificare pds | P1 |
| 2.47 | Tema da un seme nuovo: pesi dei font inesistenti e opacità | P17, P19 |
| 2.48 | Testo barrato e interlinea dal disegno al codice | P7, P22 |
| 2.49 | Dimensionamento hug nel codice: radice, testo e istanze | P26, P35 |
| 2.50 | Lo scaffold produce HTML valido | P23, P28 (in parte) |
| 2.51 | Le story `@generated` mostrano i valori di Penpot | P24 |
| 2.52 | Testo fisso diverso per cella: avviso e icona proposta dallo scaffold | P21 |
| 2.53 | Parti presenti solo in alcune celle | P30 |
| 2.54 | Regole delle skill pds emerse dal catalogo nuovo | P4, P8, P16, P20, P31, P34; workaround di P12 e P37 |
| 2.42 (esistente) | DC raggruppa celle che non sono componenti | P11, P14 (riproduzione nelle Notes) |
| 2.43 (esistente) | Il server `pds` deve ricaricare i contratti cambiati | P15, P9 (nelle Notes) |

### Tabella

| # | Punto | Osservazione | Verdetto |
|---|---|---|---|
| P1 | registri | `RENDERING_AXES` (`core/rendering.ts`) è catalogo scritto nel codice della pipeline, senza seam: un componente nuovo con un asse di rendering richiede di modificare pds (caso `linked` della LinkedCard). | **bug pds** → 2.46. Contro il criterio di SPEC R2 «senza codice per componente nella pipeline». |
| P2 | registri | `classifyField` legge i registri senza parametro; nei test serve `vi.mock`. | **libreria** — punto di configurazione di (b); in page-builder il registro è uno solo. |
| P3 | gate | axe e contrasto delle varianti presumono un catalogo non vuoto (`toBeGreaterThan(0)`); un catalogo che parte da zero li rende rossi. | **si accetta** — scelta della review 2.29 (finding 8: contro il verde vuoto). Rosso solo fino al primo GC; lo `skipIf` resta nel worktree. |
| P4 | skill | `pds-design/references/contract-rules.md:51` porta uno stato fisso del repo («è il caso della 6 in questo branch»). | **bug pds** → 2.54 |
| P5 | Storybook | con `domains/` vuoto `storybook build` avvisa «No story files found» ma resta verde. | **si accetta** — solo un avviso, sparisce con il primo componente. |
| P6 | tema | `tokens_from_css` scarta i passi di spaziatura frazionari (0.5, 1.5, 2.5, 3.5). | **si accetta** — limite dei nomi Penpot (il punto è un separatore), con avviso (`tokens-from-css.ts:169`); il designer sta sulla scala (Badge 4/8). |
| P7 | tema | Le interlinee non diventano token: l'interlinea 1.3 dei wireframe non ha un token. | **bug pds** → 2.48 |
| P8 | flusso | Nessun controllo su file Penpot «sporco» con componenti omonimi. | **bug pds** → 2.54 |
| P9 | server | Con più checkout girano più server `pds`; nessuno strumento dice la root su cui scrive. | **bug pds** → Notes della 2.43 (la stessa sonda risponde). |
| P10 | flusso | Strada «dal design» in stallo senza contratto. | **bug pds** → 2.45 |
| P11 | skill | `draw-component.md` non dice di rendere componente ogni cella prima di `group_variants`. | **bug pds** → 2.42 (esistente) |
| P12 | plugin | `applyToken` con `columnGap` lascia il gap a 0; riapplicare toglie il legame. | **si accetta** — limite del plugin Penpot; il workaround va in 2.54. |
| P13 | perimetro | Perimetro reale a 5 componenti. | **si accetta** (decisione del 2026-12-06). |
| P14 | skill | `createComponent` su `Comp / asse=valore` produce `Comp / Comp / asse=valore`. | **bug pds** → 2.42 (la sua verifica chiede già il nome dell'istanza principale). |
| P15 | server | Il server `pds` non ricarica i contratti. | **bug pds** → 2.43 (esistente) |
| P16 | skill | Versione mai rilasciata: «+1» al passo 3 e «si riscrive» al passo 4. | **bug pds** → 2.54 |
| P17 | tema | `extract_theme` importa pesi che il pacchetto fontsource non ha. | **bug pds** → 2.47 |
| P18 | gate / tema | Il gate richiede ruoli e font del tema di page-builder. | **libreria** — il gate tiene le regole e prende i valori dal consumatore; non riapre la decisione 2 della 2.29. |
| P19 | tema | TB non produce token `opacity` mentre ET li scrive. | **bug pds** → 2.47 |
| P20 | flusso | ET serve prima di GC e il flusso non lo dice. | **bug pds** → 2.54 |
| P21 | codice generato | Testo fisso per variante (glifo) perso senza avviso. | **bug pds** → 2.52 |
| P22 | codice generato | `textDecoration` non tradotto, senza avviso. | **bug pds** → 2.48 |
| P23 | codice generato | «label» → `<label>`. | **bug pds** → 2.50 |
| P24 | story | Le story `@generated` non rappresentano Penpot (requisiti dell'utente nella riga del Flusso e nell'entry). | **bug pds** → 2.51 |
| P25 | gate | axe non rileva uno stato affidato al solo colore. | **si accetta** — «testo + colore» è voce fissa del giudizio umano (2.29). |
| P26 | codice generato | Radice hug → `flex`. | **bug pds** → 2.49 (terza volta: Chip 2.29, Badge 2.40, spike). |
| P27 | libreria | Icone: nessun canale Penpot → codice. | **libreria** — convenzione per un pacchetto di icone. In page-builder resta la regola di `penpot-pipeline.md` (icona nel componente dello sviluppatore). |
| P28 | codice generato | Scaffold del Button: `href` non usato, `<label>` dentro `<button>`, `<button>` senza `type`. | **bug pds** → 2.50 per `<label>` e `type`; `href` non usato **si accetta** (vedi P36). |
| P29 | codice generato | `repeat=lista` lega il field solo per nome di parte. | **si accetta** — field → parte è del componente dello sviluppatore (`penpot-pipeline.md:24`); lo scaffold si scrive una volta. |
| P30 | codice generato | Parti di una sola variante rese in tutte; ordine = unione delle celle. | **bug pds** → 2.53 (era «non instradata» dalla 2.29). |
| P31 | VC | `ignora` su un contenitore perde il layout dei figli e la domanda non lo dice. | **bug pds** → 2.54 |
| P32 | contratti | Valore d'asse ripetuto in tre contratti. | **libreria** — modello del contratto di componente, risposta (a). |
| P33 | contratti | Nessun field obbligatorio per un solo valore d'asse. | **libreria** — risposta (a). |
| P34 | Storybook | Storybook avviato prima di GC non compila il CSS dei componenti nuovi. | **bug pds** → 2.54 (già visto nella 2.40, mai entrato nella skill). |
| P35 | codice generato | `auto-width` senza `whitespace-nowrap`, istanze hug senza `shrink-0`. | **bug pds** → 2.49 |
| P36 | composizioni | Field della composizione non passati alle istanze (`label={"label"}`), field facoltativi resi come span vuoti, `href` destrutturato e non usato. | **si accetta** — per `penpot-pipeline.md` è lavoro del componente dello sviluppatore; i dati d'esempio sono in 2.51. |
| P37 | plugin | Misure lette prima del calcolo flex, `applyToken` asincrono, `insertChild` con indici invertiti nei flex, `isComponentInstance()` vero per board dentro un principale, `export_shape` della pagina in timeout, `library.connected` inaffidabile. | **si accetta** — comportamenti di Penpot, non di pds; i workaround vanno in 2.54. |
| P38 | AC | Il suggerimento di struttura è generico (`<div … />` vuoto, senza `.map`). | **si accetta** — è un diff da adattare e il TSX è dello sviluppatore. La prova chiude la voce di deferred della 2.29 «AC non provata su un cambio di struttura». |
| P39 | VC | 21 domande per 3 decisioni; domanda `overflow` nata dal clip di default di Penpot. | **si accetta** — la skill raggruppa per layer (regola della 2.29); il ritaglio segue le regole della 2.21. |
| P40 | tema | `tokens_from_css` vuole la stringa CSS, non il file. | **si accetta** — strumento senza stato (2.24); il seme si incolla una volta. |
| P41 | design | Palette `status-*` e card fluide decise nello spike, con il `DESIGN.md` di bmad-ui vuoto. | **libreria** — da riportare in bmad-ui nell'epica di adozione. |
| P42 | contratti | `SCHEMA_VERSION` da 1 a 5 per componenti che non sono blocchi: fingerprint e versione proteggono pagine salvate che una libreria non ha. | **libreria** — risposta (a). |

## Risposte

### (a) Un componente di libreria deve avere un contratto dell'editor?

**Sì a un contratto, no al contratto dell'editor come unico tipo.** Due livelli:

- **contratto di componente** — assi, field, slot. pds ne ha bisogno per la matrice delle varianti (`group_variants`), `verify_component`, i tipi delle props, le story e `build_order`: nello spike ognuno dei 5 componenti l'ha usato. Ogni componente di libreria ne ha uno, versionato con la semver del pacchetto, senza fingerprint. Qui entrano P1 (assi di rendering), P32 (riferimento all'asse di un altro contratto) e P33 (field obbligatori per un valore d'asse).
- **contratto dell'editor** — classificazione structure/content, `SCHEMA_VERSION` + fingerprint, sezioni: rimanda al contratto di componente e esiste solo per ciò che Puck espone.

Scartata l'alternativa di un flag `editor: false` sul contratto di oggi: lascerebbe nel modello dell'editor ciò che manca alla libreria (P32, P33) e il versionamento che non le serve (P42).

### (b) Punti da rendere configurabili per usare la pipeline in un altro repo

1. **Percorsi di scrittura:** `scripts/src/shared/paths.ts:23` (tokens), `server/write-theme.ts:20` (`TOKENS_SRC_DIR`), `core/generate.ts:30` (`DOMAINS_DIR`), confine di `server/write-changes.ts` (`domains/<name>/`), `server/generated-files.ts:24-26,38` (comando di rigenerazione per prefisso `packages/tokens/src/`, scansione di `packages/` e `apps/`), descrizioni degli strumenti in `server/tools.ts:55,67`.
2. **Import nei file generati:** `core/generate.ts:520` (`cn` da `../../lib/utils`), `:270` (`class-variance-authority`), `:430` (`@storybook/react`), profondità `../<name>/` (una cartella per componente).
3. **Registri di default:** 8 punti iniettabili in 5 file (`core/verify.ts:1068-1069`, `core/build-order.ts:30-31` e `:70-71`, `core/group-variants.ts:233`, `server/server.ts:126`, `contracts/src/section.ts:94`); 2 senza seam: `contracts/src/classifier.ts:5-6` (P2) e `RENDERING_AXES` (P1 → 2.46).
4. **Pacchetto dei contratti:** il nome `@app/contracts` importato da `scripts`, e i file che CD scrive, elencati in `pds-design/references/contract-rules.md` (`registry.ts`, `index.ts`, `schema-version.ts`, `contracts.fingerprint.json`, test).
5. **Server `pds`:** avvio da `scripts/mcp-pds.sh` (`cd` alla root, `.env`) e `.mcp.json`; contratti caricati all'avvio (2.43); root su cui scrive (P9).
6. **Gate legati al consumatore:** `packages/ui/src/styles/theme-in-css.test.ts` (ruoli dell'editor, `--opacity-disabled`, postcss di `packages/ui`), `theme-contrast.test.ts` (coppie minime, `destructive`, pavimento di `muted`), `fonts.test.ts` (`Inter`, `packages/tokens/package.json`), glob di `domains/stories-axe.test.tsx`, `apps/storybook/.storybook/main.ts` e `main.test.ts` (P18).
7. **Skill:** valori fissati di `pds-setup` e percorsi scritti nelle reference di `pds-design` e `pds-code`.

## Confronto con i plan delle story 2.29 e 2.30

Nessun verdetto riapre una scelta presa:

- **P3** — la 2.29 (review, finding 8) asserisce di proposito `generated.length > 0` e ha tolto lo `skipIf`: il verdetto la conferma.
- **P18** — la decisione 2 della 2.29 (contrasto `X`/`X-foreground`, un pacchetto font per famiglia) resta; si spostano solo i valori propri di page-builder. La decisione 6 (`muted` a 3:1) è uno di quei valori.
- **P25** — coerente con «testo + colore» voce fissa del giudizio (2.29).
- **P26, P21/P27** — erano voci di deferred della prova sul Chip (2.29), non decisioni; le icone Lucide nel TSX su richiesta sono la stessa strada della 2.29.
- **P30** — la decisione 5 della 2.29 l'aveva solo tolta dal perimetro («non instradata»); 2.53 parte dalla regola di deduzione che mancava.
- **P23/P28 (2.50)** — porta nello scaffold il `type="button"` che la 2.30 ha deciso per il componente dello sviluppatore.
- **P38** — chiude la voce di deferred della 2.29 su AC con un cambio di struttura.
- Le modifiche al TSX dello spike sono tutte su richiesta dell'utente, come vuole la 2.29 («Never»).
- **Non esercitato:** la reference del comportamento della 2.30 (`behaviour.md`) non è stata usata; il Button `<a>`/`<button>` è stato scritto su richiesta. Lo spike non dice niente sul ramo Base UI / shadcn.
