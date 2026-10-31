# Migrating to mild-ui 1.0: codemod and notes

`migrate-1.0.mjs` applies the mechanical part of [MIGRATION-1.0.md](../../../MIGRATION-1.0.md). It
edits text at AST positions, so formatting and comments stay as they are, and it is idempotent.

```bash
# preview, then rewrite in place (needs `typescript`, which any project building mild-ui has)
node node_modules/@mild-ui/react/codemods/run.mjs ./src --dry
node node_modules/@mild-ui/react/codemods/run.mjs ./src
```

| Before                                                | After                                      |
| ----------------------------------------------------- | ------------------------------------------ |
| `<ThemeProvider colorMode="light">`                   | `<ThemeProvider defaultColorMode="light">` |
| `<ThemeProvider colorMode={m} onColorModeChange={f}>` | unchanged (the controlled form)            |
| `import { Field }` and `<Field>`                      | `import { FormField }` and `<FormField>`   |
| `var(--mild-colors-primary-500)`                      | `var(--mild-color-primary-500)`            |
| `var(--mild-space-1-2)`, `-full`, ...                 | `var(--mild-dimension-1-2)`, `-full`, ...  |

It only touches names imported from `@mild-ui/react`. Spots it cannot decide are printed as
"check by hand": `--mild-space-1-5`, `-2-5` and `-3-5` are also real spacing steps, and `Field`
becomes `FormField`, which takes `error`/`invalid` props instead of react-hook-form state.

## What stays manual

Everything in MIGRATION-1.0.md that is a decision rather than a rename: the default color mode is
now `"system"`, `loading` buttons are no longer `disabled`, `Box`/`Text` style props accept design
tokens only, and custom CSS keyed on old class names needs a look.

## Compound names (additive)

`Tabs`, `Accordion` and `Dialog` also expose their parts as properties. The flat names keep
working and are the same components, so nothing needs migrating:

| Flat                                                                                                                   | Compound                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `TabsList`, `TabsTrigger`, `TabsContent`                                                                               | `Tabs.List`, `Tabs.Trigger`, `Tabs.Panel`                                                                                     |
| `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                | `Accordion.Item`, `Accordion.Trigger`, `Accordion.Content`                                                                    |
| `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogCloseButton` | `Dialog.Content`, `Dialog.Header`, `Dialog.Title`, `Dialog.Description`, `Dialog.Body`, `Dialog.Footer`, `Dialog.CloseButton` |

Using a part outside its root throws `<TabsTrigger> must be rendered inside <Tabs>.` (and the
equivalent for the others).
