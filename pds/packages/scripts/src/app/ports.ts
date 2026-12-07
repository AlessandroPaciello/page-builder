import type { Change, GroupVariantsPlanner, GroupVariantsResult, Lettura, PdsConfig, Registries, ThemeCatalog } from "../core";

/**
 * Le porte dei casi d'uso: tutto ciò che sta fuori dal calcolo. Le
 * implementano `adapters/penpot` e `adapters/project`; i test le sostituiscono
 * con oggetti in memoria.
 */

/** Le letture di Penpot di cui i casi d'uso hanno bisogno, e l'unica scrittura (`group_variants`). */
export interface PenpotPort {
  readonly readComponent: (name: string) => Promise<Lettura>;
  readonly readTokenCatalog: () => Promise<ThemeCatalog>;
  /** Legge le celle, valida col piano del nucleo e solo allora scrive: `write: false` non tocca Penpot. */
  readonly groupVariants: (component: string, plan: GroupVariantsPlanner) => Promise<GroupVariantsResult>;
}

/** I sorgenti di un componente che esistono già; quelli assenti non hanno la chiave. */
export interface ComponentFiles {
  readonly existingTsx?: string;
  readonly existingStyles?: string;
  readonly existingStories?: string;
}

/** Il progetto su cui lavora la pipeline. Le cartelle ricevute sono quelle del campo `pds`. */
export interface ProjectPort {
  /** La root del progetto: i path dei `Change` sono relativi a questa. */
  readonly root: string;
  /** Il campo `pds`, riletto a ogni chiamata; lancia se manca o è errato. */
  readonly readConfig: () => PdsConfig;
  readonly componentFiles: (componentsDir: string, name: string) => ComponentFiles;
  readonly generatedComponents: (componentsDir: string) => string[];
  /** Scrive i `Change` solo nella cartella del componente; restituisce i path toccati. */
  readonly writeChanges: (componentsDir: string, name: string, changes: readonly Change[]) => string[];
  /** Scrive i file del tema solo in `tokensDir`; restituisce i path scritti. */
  readonly writeThemeFiles: (tokensDir: string, files: readonly { readonly path: string; readonly content: string }[]) => string[];
  /** Il `theme.css` di default di Tailwind installato. */
  readonly tailwindThemeCss: () => string;
}

/** I registri del pacchetto dei contratti indicato dalla configurazione. */
export interface ContractsPort {
  readonly load: (config: PdsConfig) => Promise<Registries>;
}

export interface Ports {
  readonly penpot: PenpotPort;
  readonly project: ProjectPort;
  readonly contracts: ContractsPort;
}
