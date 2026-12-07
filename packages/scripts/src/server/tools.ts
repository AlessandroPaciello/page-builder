import { z } from "zod";

import { Change, Finding, GroupVariantsResult, Lettura, Suggerimento } from "../core";
import { PdsConfig } from "./config";

/**
 * Nomi, descrizioni e schemi zod degli otto strumenti del server `pds` (Storie
 * 2.24, 2.36 e 1.3). Le uscite sono oggetti: MCP vuole uno `structuredContent`
 * oggetto, quindi i `Finding[]` di `verify_component` stanno in `{ findings }`.
 */

const name = z.string().min(1).describe("Il componente o la sezione: nome del contratto (`badge`, `badge@1`), della sezione (`carousel`) o del layer in Penpot.");

/** Un token Penpot serializzato: lo stesso valore del catalogo (stringa, lista di family o layer shadow). */
const tokenValue = z.union([
  z.string(),
  z.array(z.string()),
  z.array(z.object({ offsetX: z.string(), offsetY: z.string(), blur: z.string(), spread: z.string(), color: z.string(), inset: z.boolean() })),
]);

const penpotToken = z.object({ name: z.string(), type: z.string(), value: tokenValue });
const penpotTokenSet = z.object({ name: z.string(), tokens: z.array(penpotToken) });
const penpotTheme = z.object({ group: z.string(), name: z.string(), sets: z.array(z.string()) });
const warning = z.object({ var: z.string(), why: z.string() });

export const TOOL_NAMES = [
  "read_config",
  "tokens_from_css",
  "describe_component",
  "verify_component",
  "build_order",
  "generate_component",
  "extract_theme",
  "group_variants",
] as const;

export type ToolName = (typeof TOOL_NAMES)[number];

export const TOOLS = {
  read_config: {
    description:
      "Restituisce la root su cui lavora il server e la configurazione letta dal campo `pds` del suo package.json (percorsi relativi alla root). Una chiave mancante, sconosciuta o con un valore errato è un errore che la nomina. Non scrive niente.",
    output: z.object({ root: z.string(), config: PdsConfig }),
  },
  describe_component: {
    description: "Legge il componente da Penpot e restituisce la sua Lettura (celle, layer, token, stile, istanze, plugin data). Non scrive niente.",
    input: { name },
    output: Lettura,
  },
  verify_component: {
    description: "Legge il componente da Penpot e lo verifica contro il suo contratto (dal pacchetto `contracts_package` del campo `pds`): restituisce gli esiti (avviso, blocco, domanda). Il <Comp>.tsx esistente si legge dal disco, nella cartella `ui_components_dir` del campo `pds`. Non scrive niente.",
    input: { name },
    output: z.object({ findings: z.array(Finding) }),
  },
  build_order: {
    description: "Legge i componenti e le sezioni da Penpot e restituisce l'ordine in cui generarli (ognuno dopo quelli che contiene; gli esempi degli slot non contano). Contratti e sezioni vengono dal pacchetto `contracts_package` del campo `pds`. I componenti già generati sono quelli con un <Comp>.styles.ts @generated in `ui_components_dir` (campo `pds`). Non scrive niente.",
    input: { names: z.array(name).min(1).describe("I componenti e le sezioni da generare.") },
    output: z.object({ order: z.array(z.string()), findings: z.array(Finding) }),
  },
  generate_component: {
    description:
      "Legge il componente da Penpot, lo verifica contro il suo contratto (pacchetto `contracts_package` del campo `pds`) e scrive in <ui_components_dir>/<nome>/ (dal campo `pds`) <Comp>.styles.ts e <Comp>.stories.tsx (@generated) e, solo se manca, lo scaffold di <Comp>.tsx. Con un blocco o una domanda aperta non scrive niente. Il TSX esistente non si tocca mai: i cambi di struttura arrivano come suggerimenti.",
    input: { name },
    output: z.object({ changes: z.array(Change), findings: z.array(Finding), suggestions: z.array(Suggerimento), written: z.array(z.string()) }),
  },
  tokens_from_css: {
    description:
      "Dal seme theme.css (Tailwind v4 + ruoli shadcn) ai set e temi Penpot. Il server antepone il default di Tailwind letto dal pacchetto installato. Restituisce set, temi e un avviso per ogni spread negativo, colore fuori sRGB o variabile saltata. Non scrive niente, né su Penpot né su disco.",
    input: { css: z.string().min(1).describe("Il contenuto del seme theme.css.") },
    output: z.object({ sets: z.array(penpotTokenSet), themes: z.array(penpotTheme), warnings: z.array(warning) }),
  },
  extract_theme: {
    description:
      "Legge da Penpot tutti i set e i temi (non solo quelli attivi) e scrive in `tokens_dir` (campo `pds`) theme.css, themes/<gruppo>-<nome>.css, fonts.css e tokens.generated.ts (@generated, con l'hash del corpo). Restituisce i file scritti e i pacchetti @fontsource/* da installare.",
    input: z.object({ fonts: z.enum(["fontsource"]).optional().describe('Solo "fontsource": un altro valore è un rifiuto esplicito.') }).strict(),
    output: z.object({ written: z.array(z.string()), packages: z.array(z.string()) }),
  },
  group_variants: {
    description:
      "Raggruppa in un container di varianti le celle sciolte «Component / Axis=Value» di un componente, con una chiamata al posto della sequenza manuale di DC: matrice dal contratto e dagli assi di rendering del pacchetto `contracts_package` (senza contratto, assi e valori vengono dai nomi delle celle, e il default d'asse si sceglie dopo, in CD), nomi completi, assi impostati, istanze annidate ancora collegate; se le celle si sovrappongono le dispone in griglia, altrimenti non le sposta. L'unico strumento che scrive su Penpot (non plugin data, non token): un nome incompleto, un valore fuori contratto (se c'è il contratto), una cella doppia o senza cella di partenza (se c'è il contratto) è un rifiuto, senza scrivere, mentre le combinazioni non disegnate sono una nota (`notDrawn`); un componente già raggruppato o a cella sola non si tocca.",
    input: { component: name.describe("Il componente da raggruppare: nome del contratto (`chip`, `chip@1`) o del layer in Penpot.") },
    output: GroupVariantsResult,
  },
} as const satisfies Record<ToolName, { description: string; input?: z.ZodRawShape | z.ZodObject; output?: z.ZodType }>;
