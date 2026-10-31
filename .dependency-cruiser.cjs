// Architecture rules, enforced by `pnpm exec depcruise packages/primitives/src --config .dependency-cruiser.cjs`.
// Primitives are the framework-agnostic layer: if they import a framework, the layering is broken.
const FRAMEWORKS = "(react|react-dom|preact|vue|@vue/[^/]+)";

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "primitives-no-framework",
      comment:
        "@mild-ui/primitives must stay framework-agnostic: it may not import react, react-dom or vue (or their internals).",
      severity: "error",
      from: { path: "(^|/)packages/primitives/src/" },
      to: {
        path: [`^${FRAMEWORKS}($|/)`, `node_modules/${FRAMEWORKS}/`],
      },
    },
    {
      name: "primitives-no-framework-package",
      comment: "Primitives may not depend on the framework packages that are built on top of them.",
      severity: "error",
      from: { path: "(^|/)packages/primitives/src/" },
      to: { path: ["^@mild-ui/(react|vue)($|/)", "(^|/)packages/(react|vue)/"] },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "\\.test\\.ts$" },
  },
};
