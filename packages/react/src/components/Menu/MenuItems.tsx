"use client";

// packages/react/src/components/Menu/MenuItems.tsx
/* Keys reach the items through the menu element, which `createMenu` listens on; the item
   handlers only see the click that Enter and Space dispatch. */
/* eslint-disable jsx-a11y/click-events-have-key-events */
//
// The parts that go inside a `Menu` or `ContextMenu`: items, checkable items, radio groups,
// labels, separators and submenus. They only render roles and state; the keys, focus and
// closing are driven from the menu element by `@mild-ui/primitives/menu`.
import * as React from "react";
import type { MenuItemCoreProps } from "../../types";
import { cn } from "../../utils";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../icons";

type DivProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect">;

export interface MenuItemProps extends MenuItemCoreProps, DivProps {
  /** Called when the item is chosen with the pointer or Enter/Space. */
  onSelect?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /** Hint shown at the end, such as a key combination. */
  shortcut?: React.ReactNode;
}

function itemProps(
  { disabled, variant = "default", keepOpen }: MenuItemCoreProps,
  checkable: boolean,
  className?: string,
) {
  return {
    "aria-disabled": disabled || undefined,
    "data-keep-open": keepOpen ? "" : undefined,
    className: cn(
      "mild-menu__item",
      variant === "danger" && "mild-menu__item--danger",
      checkable && "mild-menu__item--checkable",
      className,
    ),
  };
}

/** An action. Choosing it calls `onSelect` and closes the menu (unless `keepOpen`). */
export const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(
  (
    { disabled, variant, keepOpen, onSelect, shortcut, children, className, onClick, ...rest },
    ref,
  ) => (
    <div
      ref={ref}
      role="menuitem"
      {...rest}
      tabIndex={-1}
      {...itemProps({ disabled, variant, keepOpen }, false, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!disabled) onSelect?.(event);
      }}
    >
      <span className="mild-menu__item-label">{children}</span>
      {shortcut ? <span className="mild-menu__shortcut">{shortcut}</span> : null}
    </div>
  ),
);
MenuItem.displayName = "MenuItem";

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, "onSelect"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** An item that toggles a boolean. Controlled with `checked`, or uncontrolled. */
export const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(
  (
    {
      checked: checkedProp,
      defaultChecked = false,
      onCheckedChange,
      disabled,
      variant,
      keepOpen,
      shortcut,
      children,
      className,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const [internal, setInternal] = React.useState(defaultChecked);
    const checked = checkedProp ?? internal;
    return (
      <div
        ref={ref}
        role="menuitemcheckbox"
        aria-checked={checked}
        {...rest}
        tabIndex={-1}
        {...itemProps({ disabled, variant, keepOpen }, true, className)}
        onClick={(event) => {
          onClick?.(event);
          if (disabled) return;
          if (checkedProp === undefined) setInternal(!checked);
          onCheckedChange?.(!checked);
        }}
      >
        <span className="mild-menu__indicator" aria-hidden="true">
          {checked ? <CheckIcon /> : null}
        </span>
        <span className="mild-menu__item-label">{children}</span>
        {shortcut ? <span className="mild-menu__shortcut">{shortcut}</span> : null}
      </div>
    );
  },
);
MenuCheckboxItem.displayName = "MenuCheckboxItem";

interface RadioContextValue {
  value: string | undefined;
  select: (value: string) => void;
}

const RadioContext = React.createContext<RadioContextValue | null>(null);

export interface MenuRadioGroupProps extends DivProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** A group of mutually exclusive `MenuRadioItem`s. */
export function MenuRadioGroup({
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  children,
  ...rest
}: MenuRadioGroupProps): React.ReactElement {
  const [internal, setInternal] = React.useState(defaultValue);
  const value = valueProp ?? internal;
  const context = React.useMemo<RadioContextValue>(
    () => ({
      value,
      select: (next) => {
        if (valueProp === undefined) setInternal(next);
        onValueChange?.(next);
      },
    }),
    [value, valueProp, onValueChange],
  );
  return (
    <RadioContext.Provider value={context}>
      <div role="group" className={cn("mild-menu__group", className)} {...rest}>
        {children}
      </div>
    </RadioContext.Provider>
  );
}
MenuRadioGroup.displayName = "MenuRadioGroup";

export interface MenuRadioItemProps extends Omit<MenuItemProps, "onSelect"> {
  value: string;
}

/** One choice inside a `MenuRadioGroup`. */
export const MenuRadioItem = React.forwardRef<HTMLDivElement, MenuRadioItemProps>(
  (
    { value, disabled, variant, keepOpen, shortcut, children, className, onClick, ...rest },
    ref,
  ) => {
    const group = React.useContext(RadioContext);
    if (!group) throw new Error("<MenuRadioItem> must be rendered inside <MenuRadioGroup>.");
    const checked = group.value === value;
    return (
      <div
        ref={ref}
        role="menuitemradio"
        aria-checked={checked}
        {...rest}
        tabIndex={-1}
        {...itemProps({ disabled, variant, keepOpen }, true, className)}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled) group.select(value);
        }}
      >
        <span className="mild-menu__indicator" aria-hidden="true">
          {checked ? <DotIcon /> : null}
        </span>
        <span className="mild-menu__item-label">{children}</span>
        {shortcut ? <span className="mild-menu__shortcut">{shortcut}</span> : null}
      </div>
    );
  },
);
MenuRadioItem.displayName = "MenuRadioItem";

/** A non-interactive heading for the items that follow. */
export function MenuLabel({ className, ...rest }: DivProps): React.ReactElement {
  return <div role="presentation" className={cn("mild-menu__label", className)} {...rest} />;
}
MenuLabel.displayName = "MenuLabel";

/** A divider between groups of items. */
export function MenuSeparator({ className, ...rest }: DivProps): React.ReactElement {
  return <div role="separator" className={cn("mild-menu__separator", className)} {...rest} />;
}
MenuSeparator.displayName = "MenuSeparator";

export interface MenuSubProps extends Omit<DivProps, "children"> {
  /** Text of the item that opens the submenu. */
  label: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

/** A nested menu. Right Arrow (Left in right-to-left text), Enter, Space or a click opens it. */
export function MenuSub({
  label,
  disabled,
  className,
  children,
  ...rest
}: MenuSubProps): React.ReactElement {
  return (
    <div role="none" className="mild-menu__sub">
      <div
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded="false"
        tabIndex={-1}
        {...itemProps({ disabled }, false)}
      >
        <span className="mild-menu__item-label">{label}</span>
        <ChevronRightIcon className="mild-menu__chevron" aria-hidden="true" />
      </div>
      <div
        role="menu"
        aria-label={label}
        hidden
        className={cn("mild-menu mild-menu--sub", className)}
        {...rest}
      >
        {children}
      </div>
    </div>
  );
}
MenuSub.displayName = "MenuSub";
