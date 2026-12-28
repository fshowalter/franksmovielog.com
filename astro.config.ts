import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import pagefind from "@fshowalter/astro-pagefind";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { CONTENT_ROOT } from "./src/collections/contentRoot";
import { unreviewedSearchIndex } from "./src/integrations/unreviewedSearchIndex";

// https://astro.build/config
export default defineConfig({
  build: {
    inlineStylesheets: "always",
  },
  devToolbar: {
    enabled: false,
  },
  image: {
    service: {
      config: {
        kernel: "mks2021",
      },
      entrypoint: "astro/assets/services/sharp",
    },
  },
  integrations: [
    react({ compiler: true }),
    sitemap({
      filter: (page) => page !== "https://www.franksmovielog.com/gone/",
    }),
    pagefind(),
    unreviewedSearchIndex({ contentRoot: CONTENT_ROOT }),
  ],
  site: "https://www.franksmovielog.com",
  trailingSlash: "always",
  vite: {
    optimizeDeps: {
      exclude: ["fsevents"],
    },
    plugins: [tailwindcss()],
  },
});
