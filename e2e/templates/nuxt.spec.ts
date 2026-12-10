// e2e/templates/nuxt.spec.ts
// templates/nuxt (Nuxt + @mild-ui/vue and @mild-ui/core): build, start, open the home page,
// fail on any hydration warning. See template.ts.
import { templateSuite } from "./template";

templateSuite({
  name: "nuxt",
  packages: ["vue", "core"],
  port: 3101,
  start: ["node", ".output/server/index.mjs"],
});
