import frankFrontend from "eslint-config-frank-frontend";

export default frankFrontend({
  react: true,
  tsconfigRootDir: import.meta.dirname,
  vitest: true,
});
