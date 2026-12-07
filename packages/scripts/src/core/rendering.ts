/**
 * Assi di rendering (Story 2.28): proprietà di variante che il disegno usa per
 * mostrare una resa diversa e che non sono scelte dell'editor. Le voci per
 * componente non stanno qui (bug 46): il registro `RENDERING_AXES` vive in
 * `@app/contracts` (`packages/contracts/src/rendering.ts`), accanto a
 * `COMPONENT_CONTRACTS` e fuori dal fingerprint. pds tiene il tipo e la
 * lettura del registro, che `verify.ts`, `generate.ts` e `group-variants.ts`
 * consultano: un componente nuovo dichiara un asse senza toccare pds.
 *
 * `state` non è nel registro: è l'asse riservato del nucleo (`STATE_AXIS`).
 */
import { RENDERING_AXES, type RenderingAxis } from "@app/contracts";

export type { RenderingAxis } from "@app/contracts";

/** Gli assi di rendering dichiarati per un contratto (nessuno se non c'è una voce). */
export function renderingAxesOf(contractName: string): readonly RenderingAxis[] {
  return RENDERING_AXES[contractName] ?? [];
}

/** Il prefisso delle classi di un valore dell'asse (`data-[open=true]:`). */
export function renderingPrefix(axis: RenderingAxis, value: string): string {
  return axis.prefix.replaceAll("{value}", value);
}
