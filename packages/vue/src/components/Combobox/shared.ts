// packages/vue/src/components/Combobox/shared.ts
// Internal helpers of Combobox, MultiSelect and CommandPalette.
import { matchesQuery } from "@mild-ui/primitives/combobox";

export interface ListOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
  keywords?: string[];
}

/** Every word of the query in the label or the keywords, any case or accent. */
export const defaultFilter = (option: ListOption, query: string) =>
  matchesQuery(option.label, query, option.keywords);

/** The options in groups, in the order their groups first appear. */
export function groupOptions<T extends ListOption>(
  options: readonly T[],
): { group: string | null; options: T[] }[] {
  const groups: { group: string | null; options: T[] }[] = [];
  for (const option of options) {
    const group = option.group ?? null;
    const existing = groups.find((entry) => entry.group === group);
    if (existing) existing.options.push(option);
    else groups.push({ group, options: [option] });
  }
  return groups;
}

/** The option whose label is `text` (any case), if it can be picked. */
export function findByLabel<T extends ListOption>(options: readonly T[], text: string) {
  const wanted = text.trim().toLowerCase();
  return options.find((option) => !option.disabled && option.label.toLowerCase() === wanted);
}
