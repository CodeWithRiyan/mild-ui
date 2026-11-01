"use client";

// packages/react/src/components/CommandPalette/CommandPalette.tsx
//
// A searchable list of commands in a modal dialog, opened with Ctrl/Cmd+K. The dialog comes from
// `Dialog`, the keyboard model from `@mild-ui/primitives/combobox` and the ranking, grouping and
// shortcut from `@mild-ui/primitives/command-palette`.
import * as React from "react";
import { createCombobox } from "@mild-ui/primitives/combobox";
import { createHotkey, filterCommands, groupCommands } from "@mild-ui/primitives/command-palette";
import type { CommandItem, CommandPaletteCoreProps } from "../../types";
import { cn } from "../../utils";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { useControllableState } from "../../hooks/useControllableState";
import { useMachine } from "../../hooks/useMachine";
import { useOpenState } from "../../hooks/useOpenState";
import { Dialog, DialogContent } from "../Dialog";
import { SearchIcon } from "../icons";

export interface CommandPaletteProps extends CommandPaletteCoreProps {
  className?: string;
}

type BodyProps = Omit<CommandPaletteProps, "open" | "defaultOpen" | "onOpenChange" | "shortcut"> & {
  close: () => void;
};

function visibleCommands(props: BodyProps, query: string): CommandItem[] {
  if (props.filter === null) return [...props.commands];
  return (props.filter ?? filterCommands)(props.commands, query);
}

function statusMessage(props: BodyProps, count: number): string | null {
  if (props.error) return props.errorMessage ?? "Could not load the commands";
  if (count > 0) return null;
  return props.loading
    ? (props.loadingMessage ?? "Loading…")
    : (props.emptyMessage ?? "No results");
}

function CommandPaletteBody(props: BodyProps): React.ReactElement {
  const { commands, label = "Command palette", placeholder = "Type a command or search…" } = props;
  const [query, setQuery] = useControllableState<string>(props.query, "", props.onQueryChange);
  const baseId = React.useId();
  const listId = `${baseId}-list`;
  const list = React.useRef<HTMLDivElement>(null);
  const filtered = visibleCommands(props, query);
  const groups = groupCommands(filtered);
  const message = statusMessage(props, filtered.length);
  const format = props.formatResultCount ?? defaultFormatResultCount;

  const run = (id: string): void => {
    const command = commands.find((candidate) => candidate.id === id);
    if (!command || command.disabled) return;
    command.onSelect?.(command);
    props.onSelect?.(command);
    props.close();
  };
  const machine = useMachine(
    (element: HTMLInputElement, handlers) =>
      createCombobox({
        input: element,
        listId,
        isOpen: () => true,
        getList: () => list.current,
        autoHighlight: true,
        loop: true,
        ...handlers,
      }),
    { onSelect: run },
    (instance) => instance.refresh(),
  );

  return (
    <>
      <div className="mild-command-palette__search">
        <SearchIcon />
        <input
          ref={machine.ref}
          type="text"
          className="mild-command-palette__input"
          aria-label={label}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div
        ref={list}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-busy={props.loading || undefined}
        className="mild-command-palette__list"
      >
        {groups.map((section, index) => (
          <PaletteGroup
            key={section.group ?? `ungrouped-${index}`}
            id={`${baseId}-${index}`}
            {...section}
          />
        ))}
      </div>
      {message && (
        <div
          className={cn(
            "mild-command-palette__status",
            props.error && "mild-command-palette__status--error",
          )}
        >
          {message}
        </div>
      )}
      <span role="status" aria-live="polite" className="mild-command-palette__announcer">
        {message ?? format(filtered.length)}
      </span>
    </>
  );
}

function PaletteGroup({
  id,
  group,
  items,
}: {
  id: string;
  group: string | undefined;
  items: CommandItem[];
}): React.ReactElement {
  const options = items.map((command) => (
    <div
      key={command.id}
      role="option"
      data-value={command.id}
      aria-selected={false}
      aria-disabled={command.disabled || undefined}
      className="mild-command-palette__option"
    >
      <span>{command.label}</span>
      {command.shortcut && <kbd className="mild-command-palette__shortcut">{command.shortcut}</kbd>}
    </div>
  ));
  if (group === undefined) return <>{options}</>;
  return (
    <div role="group" aria-labelledby={id} className="mild-command-palette__group">
      <div id={id} className="mild-command-palette__heading">
        {group}
      </div>
      {options}
    </div>
  );
}

/**
 * Command palette: a dialog with a search field over a grouped list of commands. Ctrl/Cmd+K
 * toggles it (change or disable with `shortcut`). Typing ranks the commands, Arrow keys move
 * (wrapping), Enter runs the highlighted one and closes the palette, Escape closes it.
 */
export function CommandPalette({
  open: openProp,
  defaultOpen,
  onOpenChange,
  shortcut = "mod+k",
  container,
  className,
  ...rest
}: CommandPaletteProps): React.ReactElement | null {
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const state = React.useRef({ open, setOpen });
  state.current = { open, setOpen };

  React.useEffect(() => {
    if (shortcut === false) return;
    const hotkey = createHotkey({
      combo: shortcut,
      onTrigger: () => state.current.setOpen(!state.current.open),
    });
    return () => hotkey.destroy();
  }, [shortcut]);

  const close = React.useCallback(() => setOpen(false), [setOpen]);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      container={container}
      className={cn("mild-command-palette-overlay", className)}
    >
      <DialogContent aria-label={rest.label ?? "Command palette"} className="mild-command-palette">
        <CommandPaletteBody {...rest} close={close} />
      </DialogContent>
    </Dialog>
  );
}
CommandPalette.displayName = "CommandPalette";
