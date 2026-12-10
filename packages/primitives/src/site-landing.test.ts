import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

// The landing page (site/) has no package of its own; this jsdom suite guards its one script.
const siteDir = resolve(import.meta.dirname, "../../../site");
const html = readFileSync(resolve(siteDir, "index.html"), "utf8");
const script = readFileSync(resolve(siteDir, "assets/site.js"), "utf8");

// Same stamp the Storybook deploy workflow writes with sed.
function stampLikeDeploy(source: string): string {
  return source.replace(
    '<html lang="en">',
    '<html lang="en" data-build-date="2026-12-10" data-commit="26a4c54">',
  );
}

function runSiteScript(source: string): Document {
  const parsed = new DOMParser().parseFromString(source, "text/html");
  document.replaceChild(document.adoptNode(parsed.documentElement), document.documentElement);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined }));
  // Indirect eval runs site.js in global scope, as a <script> tag would.
  (0, eval)(script);
  return document;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("landing page script", () => {
  it("keeps the page and writes the build date into the footer", () => {
    const document = runSiteScript(stampLikeDeploy(html));

    expect(document.querySelector('a[href="./react/"]')).not.toBeNull();
    expect(document.querySelector("main")).not.toBeNull();
    expect(document.querySelector("footer span[data-build-date]")?.textContent).toBe(
      "on 2026-12-10",
    );
  });

  it("leaves the footer empty when the page was not stamped", () => {
    const document = runSiteScript(html);

    expect(document.querySelector("footer span[data-build-date]")?.textContent).toBe("");
  });
});
