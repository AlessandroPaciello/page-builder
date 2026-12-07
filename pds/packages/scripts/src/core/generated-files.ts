import type { PdsConfig } from "./config";
import { dirPrefix, normalizeDir } from "./dirs";
import { GENERATOR_VERSION, readGeneratedHeader } from "./hash";
import type { Finding } from "./schemas";

/**
 * File `@generated` del repo (Story 2.24, livello 3 della CI): un file con il
 * marker di pds il cui hash non torna è stato modificato a mano (blocco); un
 * file con l'hash giusto ma una `GENERATOR_VERSION` diversa è da rigenerare
 * (avviso). I file senza marker non si guardano. La scansione del disco è in
 * `adapters/project/generated-files.ts`.
 */

/** Una prima riga che comincia come il marker di pds (anche se poi non si legge). */
const DAMAGED_MARKER = /^\uFEFF?(\/\/|\/\*)\s*@generated\s+pds\b/;

/** Il comando che rigenera un file: i file del tema (sotto `tokensDir`) con `extract_theme`, gli altri con `generate_component`. */
function regenCommandOf(relPath: string, tokensDir: string): string {
  return relPath.startsWith(dirPrefix(normalizeDir(tokensDir))) ? "extract_theme" : "generate_component";
}

/** L'esito del file `where` (relativo alla root, a barre) con contenuto `text`; `undefined` se non c'è niente da dire. */
export function generatedFileFinding(where: string, text: string, config: Pick<PdsConfig, "tokens_dir">): Finding | undefined {
  const header = readGeneratedHeader(text);
  if (header === undefined) {
    // Un marker di pds rovinato (hash troncato, refuso) non deve far sparire il file dal controllo.
    if (!DAMAGED_MARKER.test(text)) return undefined;
    return { level: "blocco", where, message: `La prima riga sembra il marker @generated di pds ma non si legge (hash o formato rovinati): rigenera il file con ${regenCommandOf(where, config.tokens_dir)} o togli il marker se è diventato codice tuo.` };
  }
  if (!header.ok) {
    return { level: "blocco", where, message: `Il file @generated è stato modificato a mano (hash sha256:${header.hash} diverso dal corpo): rigeneralo con ${regenCommandOf(where, config.tokens_dir)} o togli il marker se è diventato codice tuo.` };
  }
  if (header.version !== GENERATOR_VERSION) {
    return { level: "avviso", where, message: `Il file è stato generato da pds ${header.version}, il generatore è alla versione ${GENERATOR_VERSION}: rigeneralo con ${regenCommandOf(where, config.tokens_dir)}.` };
  }
  return undefined;
}
