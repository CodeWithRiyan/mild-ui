import js from "@eslint/js";
import tseslint from "typescript-eslint";
import pluginVue from "eslint-plugin-vue";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/storybook-static/**",
      "**/coverage/**",
      "**/node_modules/**",
      "**/.storybook/**",
      // Playwright output and the template builds of e2e/templates (copies with node_modules).
      "e2e/.work/**",
      "e2e/.results/**",
      "e2e/.report/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { ignoreRestSiblings: true, argsIgnorePattern: "^_", caughtErrors: "none" },
      ],
      // Component names such as Button and Select are part of the public API.
      "vue/multi-word-component-names": "off",
    },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.{jsx,tsx}"],
    plugins: { "react-hooks": reactHooks, "jsx-a11y": jsxA11y },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
    },
  },
  {
    files: ["**/*.cjs", "packages/core/scripts/**/*.js"],
    languageOptions: { sourceType: "commonjs" },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  {
    // Test files define small harness components next to the test that uses them.
    files: ["**/*.test.ts"],
    rules: { "vue/one-component-per-file": "off" },
  },
  {
    // Storybook render functions are components in practice and use "#" as placeholder links.
    files: ["**/*.stories.{ts,tsx}"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
      "jsx-a11y/anchor-is-valid": "off",
    },
  },
  {
    files: [
      "packages/react/src/**",
      "packages/primitives/src/**",
      "**/src/components/**",
      "**/src/types/**",
    ],
    rules: { "@typescript-eslint/no-explicit-any": "error" },
  },
  prettier,
);
