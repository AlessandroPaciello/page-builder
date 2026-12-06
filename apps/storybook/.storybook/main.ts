import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  // Domini: solo le story con i valori di Penpot (`*.penpot.stories.tsx`, scritte a mano,
  // spike 2.44). Le story `@generated` restano su disco e nel gate axe, ma non si mostrano:
  // usano i nomi dei field come testo (P24). `main.test.ts` controlla che ogni componente
  // con una story generata abbia la sua story Penpot. Editor: glob speculare allo smoke gate.
  stories: [
    "../../../packages/ui/src/domains/**/*.penpot.stories.@(js|jsx|mjs|ts|tsx)",
    "../../../packages/ui/src/editor/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
