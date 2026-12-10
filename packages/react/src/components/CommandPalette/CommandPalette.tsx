"use client";

// packages/react/src/components/CommandPalette/CommandPalette.tsx
//
// A command palette: a Dialog (`@mild-ui/primitives/dialog`, on the overlay stack) holding a
// combobox whose listbox of grouped commands is always shown (`@mild-ui/primitives/combobox`,
// inline). Ctrl+K or ⌘K opens it (`@mild-ui/primitives/hotkey`). This file filters and renders.
import * as React from "react";
import { createCombobox } from "@mild-ui/primitives/combobox";
import { createHotkey } from "@mild-ui/primitives/hotkey";
import type { CommandItem, CommandPaletteCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { Dialog, DialogContent } from "../Dialog";
import { SearchIcon } from "../icons";
import { ComboboxList, defaultFilter } from "../Combobox/ComboboxList";

export interface CommandPaletteProps extends CommandPaletteCoreProps {
  /** Class of the dialog panel. */
  className?: string;
  /** Class names for the inner parts. */
  ui?: {
    overlay?: string;
    search?: string;
    input?: string;
    listbox?: string;
    group?: string;
    option?: string;
    empty?: string;
  };
}

/**
 * A dialog to find and run a command: Ctrl+K or ⌘K (`hotkey`) opens it with focus in a search
 * combobox; the listbox of `items`, grouped, is always shown and the first match is active.
 * The arrows move, typing filters, Enter (or a click) runs the command (its `onSelect`, then
 * the palette's) and closes; Escape clears the search, then closes. Focus returns to where it
 * was.
 */
export function CommandPalette({
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  hotkey = "k",
  label = "Command palette",
  placeholder = "Type a command or search…",
  emptyMessage = "No results",
  filter = defaultFilter,
  className,
  ui,
}: CommandPaletteProps): React.ReactElement | null {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const [query, setQuery] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const listboxId = `${React.useId()}-listbox`;
  const visible = items.filter((item) => filter(item, query));
  const latestOpen = React.useRef(isOpen);
  latestOpen.current = isOpen;

  function close(): void {
    setQuery("");
    setOpen(false);
  }

  function run(value: string): void {
    const item = items.find((entry) => entry.value === value) as CommandItem;
    item.onSelect?.();
    onSelect?.(value);
    close();
  }

  React.useEffect(() => {
    if (hotkey === false) return;
    const instance = createHotkey({
      key: hotkey,
      onTrigger: () => (latestOpen.current ? close() : setOpen(true)),
    });
    return instance.destroy;
    // `close` and `setOpen` read the latest state through refs and the controllable setter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotkey]);

  const machine = useMachine(
    (body: HTMLDivElement, options) =>
      createCombobox({
        input: body.querySelector<HTMLInputElement>(".mild-command-palette__input")!,
        listbox: body.querySelector<HTMLElement>('[role="listbox"]')!,
        inline: true,
        autoHighlight: true,
        ...options,
      }),
    { onInputChange: setQuery, onSelect: run },
  );

  useIsomorphicLayoutEffect(() => {
    machine.instance.current?.refresh();
  });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      initialFocusRef={input}
      className={cn("mild-command-palette-overlay", ui?.overlay)}
    >
      <DialogContent aria-label={label} className={cn("mild-command-palette", className)}>
        <div ref={machine.ref} className="mild-command-palette__body">
          <div className={cn("mild-command-palette__search", ui?.search)}>
            <SearchIcon className="mild-command-palette__search-icon" />
            <input
              ref={input}
              type="text"
              // The primitive keeps these up to date.
              role="combobox"
              aria-autocomplete="list"
              aria-expanded
              aria-controls={listboxId}
              aria-label="Search commands"
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className={cn("mild-command-palette__input", ui?.input)}
            />
          </div>
          <ComboboxList
            block="mild-command-palette"
            id={listboxId}
            label="Commands"
            options={visible}
            allOptions={items}
            isSelected={() => false}
            renderOption={(item) => (
              <>
                <span className="mild-command-palette__label">{item.label}</span>
                {item.shortcut && (
                  <kbd aria-hidden="true" className="mild-command-palette__shortcut">
                    {item.shortcut}
                  </kbd>
                )}
              </>
            )}
            ui={ui}
          />
          <div className={cn("mild-command-palette__empty", ui?.empty)} role="status">
            {visible.length === 0 ? emptyMessage : ""}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
CommandPalette.displayName = "CommandPalette";
