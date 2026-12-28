export default {
  extends: "@fshowalter/stylelint-config",
  rules: {
    "at-rule-no-unknown": [
      true,
      {
        // The shared config's list, plus custom-variant and variant.
        ignoreAtRules: [
          "theme",
          "layer",
          "utility",
          "component",
          "custom-variant",
          "variant",
        ],
      },
    ],
  },
};
