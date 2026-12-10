// packages/react/src/components/Combobox/ComboboxList.tsx
//
// Internal: the listbox of a Combobox, a MultiSelect or a CommandPalette, with its options
// grouped. The keyboard and `aria-activedescendant` are `@mild-ui/primitives/combobox`'s (bound
// by the component around it); this only renders.
import * as React from "react";
import { matchesQuery } from "@mild-ui/primitives/combobox";
import { cn } from "../../utils";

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

export interface ComboboxListProps<T extends ListOption> {
  /** The block the classes are named after: "mild-combobox", "mild-command-palette". */
  block: string;
  id: string;
  label: string;
  /** Only the options to show (already filtered). */
  options: readonly T[];
  /** Every option, for stable ids (an option keeps its id while the list is filtered). */
  allOptions: readonly T[];
  isSelected: (value: string) => boolean;
  renderOption?: (option: T) => React.ReactNode;
  multiselectable?: boolean;
  ui?: { listbox?: string; group?: string; option?: string };
}

export function ComboboxList<T extends ListOption>({
  block,
  id,
  label,
  options,
  allOptions,
  isSelected,
  renderOption,
  multiselectable,
  ui,
}: ComboboxListProps<T>): React.ReactElement {
  const option = (entry: T) => (
    <div
      key={entry.value}
      id={`${id}-option-${allOptions.findIndex((candidate) => candidate.value === entry.value)}`}
      role="option"
      data-value={entry.value}
      aria-selected={isSelected(entry.value)}
      aria-disabled={entry.disabled || undefined}
      className={cn(`${block}__option`, ui?.option)}
    >
      {renderOption ? renderOption(entry) : entry.label}
    </div>
  );
  return (
    <div
      id={id}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiselectable || undefined}
      className={cn(`${block}__listbox`, ui?.listbox)}
    >
      {groupOptions(options).map(({ group, options: members }, index) =>
        group === null ? (
          members.map(option)
        ) : (
          <div
            key={group}
            role="group"
            aria-labelledby={`${id}-group-${index}`}
            className={cn(`${block}__group`, ui?.group)}
          >
            <div id={`${id}-group-${index}`} className={`${block}__group-label`}>
              {group}
            </div>
            {members.map(option)}
          </div>
        ),
      )}
    </div>
  );
}
