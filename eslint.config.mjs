import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import tseslint from "typescript-eslint";
import globals from "globals";

// The standard class rule does not cover methods on returned objects.
const method = 'Property:matches([method=true], [kind="get"], [kind="set"])';

/** @type {import("eslint").Rule.RuleModule} */
const objectMethodSpacing = {
  meta: { type: "layout", fixable: "whitespace", schema: [] },
  create(context) {
    const source = context.sourceCode;

    return {
      /** @param {import("eslint").Rule.Node} node */
      [`ObjectExpression > ${method} + ${method}`](node) {
        const comma = source.getTokenBefore(node);

        if (!comma) {
          return;
        }

        const gap = source.getLoc(node).start.line - comma.loc.end.line;
        if (gap > 1) {
          return;
        }

        context.report({
          node,
          message: "Leave a blank line between object methods.",
          fix: (fixer) =>
            fixer.insertTextAfter(comma, gap === 0 ? "\n\n" : "\n"),
        });
      },
    };
  },
};

export default [
  {
    ignores: [
      "docs/**",
      "dist/**",
      "playwright-report/**",
      "test-results/**",
      "coverage/**",
    ],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  js.configs.recommended,
  {
    plugins: {
      "@stylistic": stylistic,
      local: { rules: { "object-method-spacing": objectMethodSpacing } },
    },
    rules: {
      "local/object-method-spacing": "error",
      "@stylistic/lines-between-class-members": [
        "error",
        { enforce: [{ blankLine: "always", prev: "method", next: "method" }] },
      ],
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: ["function", "return"] },
        { blankLine: "always", prev: "multiline-block-like", next: "*" },
        // Adjacent guards can stay together. The last matching rule wins.
        { blankLine: "any", prev: "if", next: "if" },
      ],
      "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
      "no-promise-executor-return": "error",
      "no-template-curly-in-string": "error",
      "no-self-compare": "error",
      "no-unreachable-loop": "error",
      "no-throw-literal": "error",
      curly: ["error", "all"],
      "one-var": ["error", "never"],
      "no-nested-ternary": "error",
      "no-else-return": "error",
      "no-lonely-if": "error",
      "no-unneeded-ternary": "error",
      "no-sequences": "error",
      "no-multi-assign": "error",
      "no-implicit-coercion": "error",
    },
  },
  { files: ["**/*.{js,mjs,cjs}"], languageOptions: { globals: globals.node } },
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.{ts,mts,cts}"],
  })),
  {
    files: ["**/*.{ts,mts,cts}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@typescript-eslint/no-shadow": "error",
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/strict-boolean-expressions": "error",
      "@typescript-eslint/prefer-nullish-coalescing": "error",
      "@typescript-eslint/no-unnecessary-type-arguments": "error",
      "@typescript-eslint/no-misused-spread": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-unnecessary-condition": "error",
      "no-console": "error",
      eqeqeq: "error",
    },
  },
  {
    files: ["simulation/**/*.ts", "content/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["three", "three/*", "node:*", "@playwright/*"],
              message:
                "Keep village rules independent of rendering and host APIs.",
            },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        "window",
        "document",
        "localStorage",
        "sessionStorage",
        "navigator",
        "requestAnimationFrame",
        "process",
      ],
    },
  },
];
