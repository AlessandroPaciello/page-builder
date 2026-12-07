/**
 * Assi di rendering (Story 2.28): proprietà di variante che il disegno usa per
 * mostrare una resa diversa e che non sono scelte dell'editor. Le voci per
 * componente non stanno qui (bug 46): il registro arriva in ingresso, dal
 * pacchetto dei contratti del progetto. pds tiene il tipo e la lettura del
 * registro, che `verify.ts` e `group-variants.ts` consultano: un componente
 * nuovo dichiara un asse senza toccare pds.
 *
 * `state` non è nel registro: è l'asse riservato del nucleo (`STATE_AXIS`).
 */
import type { RenderingRegistry } from "./contract";

export interface RenderingAxis {
  /** Il nome della proprietà di variante in Penpot. */
  readonly name: string;
  /** I valori disegnati, nell'ordine in cui compaiono nella cella di partenza. */
  readonly values: readonly string[];
  /** Il valore della cella di partenza: le altre celle contribuiscono classi prefissate. */
  readonly base: string;
  /** Il prefisso Tailwind delle classi di un valore diverso da `base`; `{value}` è sostituito dal valore. */
  readonly prefix: string;
}

/** Gli assi di rendering dichiarati per un contratto (nessuno se non c'è una voce). */
export function renderingAxesOf(registry: RenderingRegistry, contractName: string): readonly RenderingAxis[] {
  return registry[contractName] ?? [];
}

/** Il prefisso delle classi di un valore dell'asse (`data-[open=true]:`). */
export function renderingPrefix(axis: RenderingAxis, value: string): string {
  return axis.prefix.replaceAll("{value}", value);
}
