/**
 * Versione dello schema delle props, posseduta da `contracts` (AD-6): i payload
 * salvati la portano con sé. Ogni cambio di contratto o di sezione è un bump
 * esplicito, con una nuova voce in `tests/contracts.fingerprint.json`.
 *
 * 1: catalogo vuoto (nessun contratto né sezione). Versione mai rilasciata.
 */
export const SCHEMA_VERSION = 1;
