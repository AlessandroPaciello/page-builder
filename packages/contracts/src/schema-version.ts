/**
 * Versione dello schema delle props, posseduta da `contracts` (AD-6): i payload
 * salvati la portano con sé. Ogni cambio di contratto o di sezione è un bump
 * esplicito, con una nuova voce in `tests/contracts.fingerprint.json`.
 *
 * 1: catalogo vuoto (nessun contratto né sezione). Versione mai rilasciata.
 *
 * 2 (spike 2.44): entra `status-pill@1` (asse `status` backlog/ready/
 * in-progress/review/done/blocked/dropped, default `backlog`; field `label`).
 *
 * 3 (spike 2.44): entrano `badge@1` (field `label`) e `button@1` (field
 * `label`, `href` stringa facoltativa), senza assi.
 *
 * 4 (spike 2.44): entra `ticket-card@1` (composizione di badge e status-pill;
 * field ticketId, issue, heading, status, statusLabel, tags, note facoltativo).
 *
 * 5 (spike 2.44): entra `linked-card@1` (asse `linked` true/false; field
 * caption, actionLabel e, facoltativi, position, status, statusLabel,
 * blockedLabel, message, actionHref; `blocked` boolean default false).
 */
export const SCHEMA_VERSION = 5;
