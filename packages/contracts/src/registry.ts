import { badge } from "./components/badge";
import { button } from "./components/button";
import { linkedCard } from "./components/linked-card";
import { statusPill } from "./components/status-pill";
import { ticketCard } from "./components/ticket-card";
import type { ComponentContract } from "./contract";
import type { SectionDefinition } from "./section";

/**
 * Unico punto che elenca i contratti: classifier, fingerprint e test leggono
 * da qui. Vuoto: il catalogo parte da zero, e i contratti si aggiungono con
 * `pds-design` (DC/CD).
 */
export const COMPONENT_CONTRACTS = {
  [statusPill.name]: statusPill,
  [badge.name]: badge,
  [button.name]: button,
  [ticketCard.name]: ticketCard,
  [linkedCard.name]: linkedCard,
} as const satisfies Readonly<Record<string, ComponentContract>>;

/** Unico punto che elenca le definizioni di sezione. Vuoto. */
export const SECTION_DEFINITIONS = {} as const satisfies Readonly<Record<string, SectionDefinition>>;
