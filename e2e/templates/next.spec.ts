// e2e/templates/next.spec.ts
// templates/next-app-router (Next.js App Router + @mild-ui/react): build, start, open the home
// page, fail on any hydration warning. See template.ts.
import { templateSuite } from "./template";

templateSuite({
  name: "next-app-router",
  packages: ["react"],
  port: 3100,
  start: ["pnpm", "exec", "next", "start", "--port", "3100", "--hostname", "127.0.0.1"],
});
