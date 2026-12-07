import type { Registries } from "./contract";
import { baseCatalog } from "./extract-theme";
import { scaleFromThemeCss } from "./geometry";
import { generateTheme, type ThemeCatalog } from "./theme-generator";
import type { TokenType } from "./token-names";
import type { CoreInput } from "./verify";

/** `tokenTypeOf` e `scale` dal catalogo token: si rileggono a ogni chiamata. Solo la base (le varianti ripetono i nomi). */
export function coreContext(catalog: ThemeCatalog, registries: Registries): CoreInput {
  const base = baseCatalog(catalog);
  const types = new Map<string, TokenType>();
  for (const set of base.sets) for (const token of set.tokens) types.set(token.name, token.type);
  return {
    tokenTypeOf: (tokenName) => types.get(tokenName),
    scale: scaleFromThemeCss(generateTheme(base).css),
    ...registries,
  };
}
