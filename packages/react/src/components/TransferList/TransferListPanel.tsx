// packages/react/src/components/TransferList/TransferListPanel.tsx
// One side of a TransferList: a titled, searchable, multi-select listbox.
import * as React from "react";
import { filterItems, selectableIds, toggleId } from "@mild-ui/primitives/transfer-list";
import type { TransferListItem } from "../../types";

export interface TransferListPanelProps {
  title: string;
  items: TransferListItem[];
  /** Ids picked in this list. */
  picked: string[];
  onPickedChange: (picked: string[]) => void;
  /** Called with one id when Enter is pressed on it. */
  onMove: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  searchable: boolean;
  searchLabel: string;
  countText: string;
  disabled: boolean;
}

function nextFocusId(visible: TransferListItem[], from: string | null, key: string): string | null {
  const enabled = visible.filter((item) => !item.disabled);
  if (enabled.length === 0) return null;
  if (key === "Home") return enabled[0].id;
  if (key === "End") return enabled[enabled.length - 1].id;
  const at = enabled.findIndex((item) => item.id === from);
  if (key === "ArrowDown") return enabled[Math.min(enabled.length - 1, at + 1)].id;
  if (key === "ArrowUp") return enabled[Math.max(0, at === -1 ? 0 : at - 1)].id;
  return null;
}

export function TransferListPanel(props: TransferListPanelProps) {
  const { title, items, picked, onPickedChange, onMove, query, onQueryChange } = props;
  const titleId = React.useId();
  const listRef = React.useRef<HTMLUListElement>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const visible = filterItems(items, query);
  const tabStop =
    visible.find((item) => item.id === activeId && !item.disabled) ??
    visible.find((item) => !item.disabled);

  const focusItem = (id: string | null): void => {
    if (id === null) return;
    setActiveId(id);
    const options = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    );
    options.find((option) => option.getAttribute("data-id") === id)?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>): void => {
    const id = (event.target as HTMLElement).getAttribute("data-id");
    if (id === null || props.disabled) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      onPickedChange(selectableIds(visible));
    } else if (event.key === " ") {
      event.preventDefault();
      onPickedChange(toggleId(picked, id));
    } else if (event.key === "Enter") {
      event.preventDefault();
      onMove(id);
    } else {
      const target = nextFocusId(visible, id, event.key);
      if (target === null) return;
      event.preventDefault();
      focusItem(target);
    }
  };

  return (
    <section className="mild-transfer-list__panel">
      <div className="mild-transfer-list__header">
        <h3 id={titleId} className="mild-transfer-list__title">
          {title}
        </h3>
        <span className="mild-transfer-list__count">{props.countText}</span>
      </div>
      {props.searchable && (
        <input
          type="search"
          className="mild-transfer-list__search"
          aria-label={props.searchLabel}
          value={query}
          disabled={props.disabled}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      )}
      <ul
        ref={listRef}
        role="listbox"
        aria-multiselectable="true"
        aria-labelledby={titleId}
        className="mild-transfer-list__list"
        onKeyDown={onKeyDown}
      >
        {visible.map((item) => (
          // The listbox owns the key handling; each option is a focusable element.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={item.id}
            role="option"
            data-id={item.id}
            className="mild-transfer-list__option"
            aria-selected={picked.includes(item.id)}
            aria-disabled={item.disabled || props.disabled || undefined}
            tabIndex={item.id === tabStop?.id ? 0 : -1}
            onFocus={() => setActiveId(item.id)}
            onClick={() => {
              if (!item.disabled && !props.disabled) onPickedChange(toggleId(picked, item.id));
            }}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
