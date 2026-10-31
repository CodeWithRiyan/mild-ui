// Builds one CSS file per theme (dist/themes/<name>.css) from src/semantics/<name>.json.
//
// The theme files define the same keys (background, foreground, ...), so they cannot share one
// Style Dictionary run: each gets its own, with the primitives and shared semantic colors as
// context so {color.*} references resolve, and only that theme's tokens in the output.
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import StyleDictionary from "style-dictionary";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SHARED_SEMANTIC_FILES = new Set(["colors.json", "animation.json"]);

const themeNames = readdirSync(join(root, "src/semantics"))
  .filter((file) => file.endsWith(".json") && !SHARED_SEMANTIC_FILES.has(file))
  .map((file) => file.replace(/\.json$/, ""))
  .sort();

for (const name of themeNames) {
  const themeFile = join(root, `src/semantics/${name}.json`);
  const dictionary = new StyleDictionary({
    log: { verbosity: "silent" },
    source: [
      join(root, "src/primitives/**/*.json"),
      join(root, "src/semantics/colors.json"),
      themeFile,
    ],
    platforms: {
      css: {
        transformGroup: "css",
        prefix: "mild",
        buildPath: join(root, "dist/themes/"),
        files: [
          {
            destination: `${name}.css`,
            format: "css/variables",
            filter: (token) => token.filePath === themeFile,
            options: { outputReferences: true, selector: `[data-theme="${name}"]` },
          },
        ],
      },
    },
  });
  await dictionary.buildAllPlatforms();
}
