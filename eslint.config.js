import { defineConfig } from "eslint-config-frank";
import frankFrontend from "eslint-config-frank-frontend";
import frankReact from "eslint-config-frank-react";
import frankVitest from "eslint-config-frank-vitest";

export default defineConfig(
  frankFrontend({ tsconfigRootDir: import.meta.dirname }),
  frankReact(),
  frankVitest(),
);
