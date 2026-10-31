// packages/react/codemods/migrate-1.0.mjs
//
// Mechanical part of the 0.x -> 1.0 migration (see MIGRATION-1.0.md). Pure function over source
// text so it can be tested with before/after fixtures; the CLI in run.mjs applies it to files.
//
//   - `<ThemeProvider colorMode="x">`  -> `defaultColorMode="x"` (unless `onColorModeChange`
//     is set, which marks the controlled form that 1.0 keeps)
//   - `Field` (deprecated alias)       -> `FormField`, in the import and every JSX tag
//   - `--mild-colors-*`                -> `--mild-color-*`
//   - `--mild-space-<fraction>`        -> `--mild-dimension-<fraction>` (1-5, 2-5 and 3-5 stay:
//     they are also real spacing steps, so they are reported for a manual check)
//
// Edits are text splices at AST positions, so formatting and comments survive untouched.
import ts from "typescript";

const PACKAGE = "@mild-ui/react";
const AMBIGUOUS_FRACTIONS = new Set(["1-5", "2-5", "3-5"]);
const FRACTION_PATTERN = /--mild-space-(full|\d+-\d+)(?![\w-])/g;
const COLORS_PATTERN = /--mild-colors-/g;
const SCRIPT_KINDS = new Map([
  [".tsx", ts.ScriptKind.TSX],
  [".jsx", ts.ScriptKind.JSX],
  [".ts", ts.ScriptKind.TS],
  [".js", ts.ScriptKind.JS],
  [".mjs", ts.ScriptKind.JS],
]);

/**
 * @typedef {{ start: number, end: number, text: string }} Edit
 * @typedef {{ output: string, changes: string[], manual: string[] }} TransformResult
 */

/** @param {string} fileName */
function scriptKindOf(fileName) {
  const dot = fileName.lastIndexOf(".");
  return SCRIPT_KINDS.get(dot === -1 ? "" : fileName.slice(dot));
}

/** Names the file imports from @mild-ui/react, keyed by imported name. */
function collectImports(sourceFile) {
  /** @type {Map<string, ts.ImportSpecifier>} */
  const imports = new Map();
  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue;
    if (statement.moduleSpecifier.text !== PACKAGE) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      imports.set((element.propertyName ?? element.name).text, element);
    }
  }
  return imports;
}

/** @param {ts.Node} node @param {(node: ts.Node) => void} visit */
function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/** @param {ts.JsxAttributes} attributes @param {string} name */
function findAttribute(attributes, name) {
  return attributes.properties.find(
    (property) => ts.isJsxAttribute(property) && property.name.getText() === name,
  );
}

/** @returns {Edit[]} */
function themeProviderEdits(sourceFile, imports, changes) {
  const local = imports.get("ThemeProvider")?.name.text;
  if (!local) return [];
  /** @type {Edit[]} */
  const edits = [];
  walk(sourceFile, (node) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
    if (node.tagName.getText() !== local) return;
    const attribute = findAttribute(node.attributes, "colorMode");
    if (!attribute || findAttribute(node.attributes, "onColorModeChange")) return;
    const name = /** @type {ts.JsxAttribute} */ (attribute).name;
    edits.push({ start: name.getStart(), end: name.getEnd(), text: "defaultColorMode" });
    changes.push("ThemeProvider: colorMode -> defaultColorMode");
  });
  return edits;
}

/** @returns {Edit[]} */
function fieldEdits(sourceFile, imports, changes, manual) {
  const specifier = imports.get("Field");
  if (!specifier || specifier.propertyName) return [];
  if (imports.has("FormField")) {
    manual.push("Field and FormField are both imported: replace Field with FormField by hand");
    return [];
  }
  /** @type {Edit[]} */
  const edits = [{ start: specifier.getStart(), end: specifier.getEnd(), text: "FormField" }];
  walk(sourceFile, (node) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
    if (node.tagName.getText() !== "Field") return;
    edits.push({ start: node.tagName.getStart(), end: node.tagName.getEnd(), text: "FormField" });
  });
  walk(sourceFile, (node) => {
    if (!ts.isJsxClosingElement(node) || node.tagName.getText() !== "Field") return;
    edits.push({ start: node.tagName.getStart(), end: node.tagName.getEnd(), text: "FormField" });
  });
  changes.push("Field -> FormField");
  manual.push("FormField takes error/invalid props instead of react-hook-form state: check props");
  return edits;
}

/** @param {string} source @returns {{ text: string, changes: string[], manual: string[] }} */
function rewriteCssVariables(source) {
  const changes = [];
  const manual = [];
  let text = source.replace(COLORS_PATTERN, () => {
    changes.push("--mild-colors-* -> --mild-color-*");
    return "--mild-color-";
  });
  text = text.replace(FRACTION_PATTERN, (match, fraction) => {
    if (AMBIGUOUS_FRACTIONS.has(fraction)) {
      manual.push(`${match}: also a spacing step, check whether a fraction was meant`);
      return match;
    }
    changes.push(`${match} -> --mild-dimension-${fraction}`);
    return `--mild-dimension-${fraction}`;
  });
  return { text, changes, manual };
}

/** @param {string} source @param {Edit[]} edits */
function applyEdits(source, edits) {
  const ordered = [...edits].sort((a, b) => b.start - a.start);
  return ordered.reduce(
    (text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end),
    source,
  );
}

/**
 * Migrates one file's text.
 * @param {string} source
 * @param {string} fileName decides the parser (.tsx/.ts/.jsx/.js); other names only get the CSS rewrite
 * @returns {TransformResult}
 */
export function transformSource(source, fileName) {
  const kind = scriptKindOf(fileName);
  const changes = [];
  const manual = [];
  let text = source;
  if (kind !== undefined) {
    const sourceFile = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
    const imports = collectImports(sourceFile);
    const edits = [
      ...themeProviderEdits(sourceFile, imports, changes),
      ...fieldEdits(sourceFile, imports, changes, manual),
    ];
    text = applyEdits(source, edits);
  }
  const css = rewriteCssVariables(text);
  return {
    output: css.text,
    changes: [...changes, ...css.changes],
    manual: [...manual, ...css.manual],
  };
}
