import type { z } from "zod";

import type { RenderingAxis } from "./rendering";

/**
 * La forma del contratto che il nucleo legge. Il nucleo non ha registri propri:
 * contratti, sezioni e assi di rendering arrivano in ingresso (`Registries`),
 * dal pacchetto che il progetto indica nel campo `pds` (li carica il server).
 */

/** Un asse `option` del contratto: una prop scelta dall'editor, con stile per variante. */
export interface ContractAxis {
  readonly name: string;
  readonly type: "option";
  readonly values: readonly [string, ...string[]];
  readonly default: string;
}

export interface FieldDef {
  readonly schema: z.ZodType;
  /** `structure` è bloccata nelle sezioni, `content` è modificabile. */
  readonly kind: "structure" | "content";
  /** Il valore d'esempio di story e scaffold; senza, si ricava dal tipo zod. */
  readonly sample?: unknown;
}

export interface ComponentContract {
  /** kebab-case: la parte `nome` del plugin data `nome@versione`. */
  readonly name: string;
  readonly version: number;
  readonly axes: readonly ContractAxis[];
  readonly fields: Readonly<Record<string, FieldDef>>;
}

export interface SectionNode {
  readonly id: string;
  /** Nome di un contratto di componente; nel nodo radice, il nome della sezione. */
  readonly component: string;
  readonly props: Readonly<Record<string, unknown>>;
  readonly slot?: string;
  readonly children?: readonly SectionNode[];
}

export interface SlotDef {
  readonly id: string;
  readonly allow: readonly [string, ...string[]];
  readonly max?: number;
}

export interface SectionDefinition {
  readonly name: string;
  readonly version: number;
  readonly fields: Readonly<Record<string, FieldDef>>;
  readonly root: SectionNode;
  readonly slots: readonly SlotDef[];
}

export type ContractRegistry = Readonly<Record<string, ComponentContract>>;
export type SectionRegistry = Readonly<Record<string, SectionDefinition>>;
/** Contratto → i suoi assi di rendering. */
export type RenderingRegistry = Readonly<Record<string, readonly RenderingAxis[]>>;

/** I tre registri del progetto. */
export interface Registries {
  readonly contracts: ContractRegistry;
  /** Una `Lettura` può portare il contratto di una sezione. */
  readonly sections: SectionRegistry;
  readonly renderingAxes: RenderingRegistry;
}
