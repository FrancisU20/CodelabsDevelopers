import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const LAYERS = ["contract", "request", "generation", "simulation", "admission", "editorial", "features", "composition", "app"];
const UI_PACKAGES = ["react", "react/*", "react-dom", "next", "next/*", "fumadocs-*", "fumadocs-*/**"];

const ALLOWED_LAYERS = {
  contract: [],
  request: ["contract"],
  generation: ["contract", "request"],
  simulation: ["contract", "request"],
  admission: ["contract", "simulation"],
  editorial: ["contract"],
  features: ["contract", "request", "generation", "simulation"],
  composition: ["contract", "request", "generation", "editorial", "features"],
};
const FRAMEWORK_FREE = new Set(["contract", "request", "generation", "simulation", "admission", "editorial"]);

const layerBoundary = ([layer, allowed]) => {
  const forbidden = LAYERS.filter((name) => name !== layer && !allowed.includes(name));
  return {
    files: [`src/${layer}/**`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: forbidden.map((name) => `**/${name}/**`), message: `${layer} may only import: ${allowed.join(", ")}.` },
            ...(FRAMEWORK_FREE.has(layer) ? [{ group: UI_PACKAGES, message: `${layer} is framework-free.` }] : []),
          ],
        },
      ],
    },
  };
};

const noComments = {
  meta: { type: "problem", schema: [], messages: { comment: "Express intent through names instead of comments." } },
  create: (context) => ({
    Program: () => context.sourceCode.getAllComments().forEach(({ loc }) => context.report({ loc, messageId: "comment" })),
  }),
};

const NETWORK_GLOBALS = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource"];

const loops = ["ForStatement", "ForInStatement", "ForOfStatement", "WhileStatement", "DoWhileStatement"];

export default defineConfig([
  globalIgnores([".next/**", "out/**", "test-results/**", "playwright-report/**", "next-env.d.ts", ".source/**", "infra/cdk.out/**"]),
  ...tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  {
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: {
      "local/no-comments": "error",
      "no-restricted-syntax": ["error", ...loops.map((selector) => ({ selector, message: "Use a declarative form." }))],
      "no-else-return": ["error", { allowElseIf: false }],
      eqeqeq: "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      complexity: ["error", 10],
      "max-depth": ["error", 2],
      "max-params": ["error", 4],
      "max-lines": ["error", 300],
      "id-length": ["error", { min: 3, exceptions: ["id", "$"], properties: "never" }],
    },
  },
  {
    files: ["src/**", "scripts/**", "infra/**"],
    rules: { "max-lines-per-function": ["error", 30] },
  },
  {
    files: ["src/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        ...NETWORK_GLOBALS.map((name) => ({ name, message: "The portal never sends what the reader writes." })),
      ],
      "no-restricted-properties": ["error", { object: "navigator", property: "sendBeacon" }],
    },
  },
  {
    files: ["infra/edge/**"],
    rules: { "@typescript-eslint/no-unused-vars": ["error", { varsIgnorePattern: "^handler$" }] },
  },
  ...Object.entries(ALLOWED_LAYERS).map(layerBoundary),
]);
