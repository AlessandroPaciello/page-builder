import type { Preview } from "@storybook/react";
// Il CSS del progetto: la chiave `stylesheet` del file dei valori (alias in main.ts).
import "@pds/stylesheet.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
