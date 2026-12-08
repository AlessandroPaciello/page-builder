# Convenzioni di scrittura BMad

Come si scrivono ticket, plan e documenti BMad in questo repo, per chiunque lavori sul progetto (persona o agente).

## La regola di base: il formato è quello di BMad

La sintassi non è definita qui. La definiscono i template e gli script di BMad, che restano la specifica: questo documento non li ripete e non li sostituisce.

| Cosa | Specifica |
|---|---|
| Initiative, epic, story | `.agents/skills/bmad-agent-po/assets/ticket-template.md` |
| Bug | `.agents/skills/bmad-agent-po/assets/bug-template.md` |
| Spike | `.agents/skills/bmad-agent-po/assets/spike-template.md` |
| `tickets.toml` (entry, epic, initiative; forme di `after`) | `.agents/skills/bmad-agent-po/assets/tickets-template.toml` |
| Plan di una story | `.agents/skills/bmad-build/plan-template.md` |
| Stati e loro mappa sulla board | `_bmad/method/scripts/tickets.py` (`STATUSES`, `STATES`, `STATE_OF`) |
| Retrospettiva di un'epica | `RETROSPECTIVE.md` nella cartella dell'epica, frontmatter di `.agents/skills/bmad-retrospective/references/retro-document.md` |

I file sotto `.agents/skills/` si sovrascrivono a ogni aggiornamento di BMad: non si modificano. Le regole del team si aggiungono con gli override in `_bmad/custom/` (vedi sotto).

In breve, dai template:

- lo stato di una story sta nel plan (`status`, `assignee`, `blocked_*`), mai nel file della story; `tracker_status` arriva dalla sincronizzazione con GitHub;
- titolo, `covers`, `after`, `hitl` e `risk` di una story stanno nell'entry di `tickets.toml`; il file della story li riporta uguali (`tickets.py status` segnala le differenze come `drift`);
- requisiti: initiative `R<n> (<id della fonte>)`, epic `R<n> (parent R<m>)`, story `Verify:` oppure criteri Given/When/Then numerati;
- ticket chiusi o scartati restano come sono stati scritti. Unica eccezione voluta: il branch `chore/uniforma-formato-bmad` (dicembre 2026) ha portato una volta sola i ticket e i plan storici, compresi quelli v6, al formato attuale; l'originale resta nella storia di git.

## Regole aggiunte dal team

Valgono per ticket e plan nuovi o ancora aperti. Sono in `_bmad/custom/bmad-agent-po.toml`, quindi Sofia le applica e le controlla.

1. **Lingua**: ticket, plan e documenti in italiano. Nomi di file, chiavi del frontmatter e identificatori restano quelli di BMad.
2. **Titoli senza numerazione**: niente `1.4 …` nel titolo. Il riferimento a una story è `<epica>.<id>` ed è calcolato dall'albero, non scritto nel titolo.
3. **Design**: una story che tocca la UI ha in References una riga `design — <link al file o alla board Penpot>`.
4. **Requisiti dell'epic su una riga**: `**R<n> (parent R<m>):** Titolo. Testo`, con gli eventuali scenari come elenco sotto la riga, non come heading.
5. **GitHub**: ogni ticket pubblicato ha la label del tipo (`epic`, `story`, `spike`, `bug`) e quella del rischio (`risk:low|medium|high`); `hitl` se una persona fa parte del lavoro. Lo stato si legge dalle label `backlog`, `in-progress`, `review` e dalla chiusura della issue.
6. **Assegnazione**: chi prende una story si assegna la issue; l'`assignee` nel plan arriva con `tickets.py mirror`, non si scrive a mano.
7. **Merge**: ogni story ha il suo branch e la sua PR verso `develop` (vedi `_bmad/custom/bmad-build.toml`). Il merge (squash) lo fa una persona, non un agente.

## Dove stanno le regole

| Livello | File | Committato |
|---|---|---|
| Regole del team su Sofia (ticket) | `_bmad/custom/bmad-agent-po.toml` | sì |
| Regole del team sui build | `_bmad/custom/bmad-build.toml` | sì |
| Store dei ticket (GitHub) | `_bmad/custom/ticketing-store-config.toml` | sì |
| Preferenze personali, iniziativa attiva | `_bmad/custom/*.user.toml` | no (gitignored) |
| Regole valide anche fuori da BMad | `AGENTS.md` | sì |

Ognuno imposta la propria iniziativa attiva in `_bmad/custom/config.user.toml`:

```toml
[core]
active_initiative = "initiative-page-builder"
```

## Controllo

`pnpm bmad:check` legge l'albero dei ticket con `tickets.py` e fallisce se trova dipendenze non risolte, ordine incoerente o `drift` tra `tickets.toml` e i file. Gira anche in CI.
