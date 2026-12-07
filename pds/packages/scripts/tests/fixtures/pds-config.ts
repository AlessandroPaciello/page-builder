import type { PdsConfig } from "../../src/server/config";

/** Un campo `pds` completo e valido, con percorsi di prova. */
export const PDS_CONFIG: Required<PdsConfig> = {
  tokens_dir: "tokens/src",
  ui_components_dir: "ui/src/components",
  contracts_dir: "contracts",
  scan_dirs: ["tokens", "ui"],
  contracts_package: "@acme/contracts",
  tokens_package: "@acme/tokens",
  ui_package: "@acme/ui",
  storybook_command: "pnpm storybook",
  cn_import: "../../helpers/cn",
  variants_import: "@acme/variants",
  story_types_import: "@acme/storybook",
  theme_gates: "ui/theme-gates.json",
  a11y_baseline: "docs/a11y-baseline.md",
};
