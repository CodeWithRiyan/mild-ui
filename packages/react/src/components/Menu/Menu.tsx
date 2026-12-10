"use client";

// packages/react/src/components/Menu/Menu.tsx
//
// A menu button's menu (and, through ContextMenu, a context menu), with checkbox and radio
// items and submenus. Behaviour (the WAI-ARIA menu button and menu keyboard patterns, focus,
// typeahead, submenus, Escape and outside clicks on the shared overlay stack, placement) comes
// from `@mild-ui/primitives/menu`; this file renders the parts and maps props. The primitive
// activates an item by clicking it, so each item handles selection in its click handler, for
// the pointer and the keyboard alike.
import * as React from "react";
import { createMenu } from "@mild-ui/primitives/menu";
import type { FloatingPlacement, MenuCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { cloneWithProps } from "../../utils/slot";
import { Portal } from "../Portal";
import { CheckIcon, ChevronRightIcon, DotIcon } from "../icons";

/** Shared by Menu and ContextMenu (internal: not exported from the package). */
export interface MenuContextValue {
  kind: "menu" | "context";
  open: boolean;
  /** Changes whenever the open state is asked to change, so the parts re-render and resync. */
  revision: number;
  setOpen: (open: boolean) => void;
  /** The menu button (Menu). */
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  /** The area that opens the menu on right click (ContextMenu). */
  areaRef: React.MutableRefObject<HTMLElement | null>;
  triggerId: string;
  contentId: string;
  placement: FloatingPlacement;
  loop: boolean;
}

export const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenuContext(part: string): MenuContextValue {
  const context = React.useContext(MenuContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <Menu> or <ContextMenu>.`);
  return context;
}

/** The root of Menu and ContextMenu: open state and ids (internal). */
export function useMenuRoot(
  kind: MenuContextValue["kind"],
  props: MenuCoreProps,
): MenuContextValue {
  const {
    open,
    defaultOpen = false,
    onOpenChange,
    placement = "bottom-start",
    loop = true,
  } = props;
  const [isOpen, setOpen, revision] = useControllableState(open, defaultOpen, onOpenChange);
  const id = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const areaRef = React.useRef<HTMLElement | null>(null);
  return React.useMemo(
    () => ({
      kind,
      open: isOpen,
      revision,
      setOpen,
      triggerRef,
      areaRef,
      triggerId: `${id}-trigger`,
      contentId: `${id}-content`,
      placement,
      loop,
    }),
    [kind, isOpen, setOpen, id, placement, loop, revision],
  );
}

export interface MenuProps extends MenuCoreProps {
  /** A `MenuTrigger`, then a `MenuContent`. */
  children?: React.ReactNode;
}

/**
 * A menu button's menu. Controlled through `open` + `onOpenChange`, or uncontrolled with
 * `defaultOpen`. Keyboard per the WAI-ARIA menu button and menu patterns: Enter, Space and
 * ArrowDown open it on the first item (ArrowUp on the last), arrows move and wrap, Home / End
 * jump, typing finds items, Enter activates, Space toggles checkbox and radio items, ArrowRight
 * and ArrowLeft open and close submenus, Escape closes, Tab leaves.
 */
export function Menu({ children, ...props }: MenuProps): React.ReactElement {
  const context = useMenuRoot("menu", props);
  return <MenuContext.Provider value={context}>{children}</MenuContext.Provider>;
}
Menu.displayName = "Menu";

export interface MenuTriggerProps {
  /** The single element that opens the menu (a `Button`): it must forward its ref. */
  children: React.ReactElement;
}

/** Makes its child the menu button: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`. */
export function MenuTrigger({ children }: MenuTriggerProps): React.ReactElement {
  const context = useMenuContext("MenuTrigger");
  return cloneWithProps(
    children,
    {
      id: context.triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": context.open,
      "aria-controls": context.contentId,
    },
    context.triggerRef,
  );
}
MenuTrigger.displayName = "MenuTrigger";

export type MenuContentProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The menu (`role="menu"`), rendered in a `Portal` and kept mounted while closed (`hidden`).
 * Named by the menu button unless it has an `aria-label` or `aria-labelledby`.
 */
export const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  ({ className, children, ...rest }, ref) => {
    const context = useMenuContext("MenuContent");
    const machine = useMachine(
      (menu: HTMLDivElement, options) =>
        createMenu({
          menu,
          trigger: context.kind === "menu" ? context.triggerRef.current : null,
          contextTarget: context.kind === "context" ? context.areaRef.current : null,
          ...options,
        }),
      { onOpenChange: context.setOpen, placement: context.placement, loop: context.loop },
      undefined,
      [context.loop],
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setOpen(context.open);
      instance.setPlacement(context.placement);
      instance.update();
    });

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    const named = rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
    return (
      <Portal>
        <div
          ref={composedRef}
          role="menu"
          tabIndex={-1}
          aria-labelledby={named || context.kind === "context" ? undefined : context.triggerId}
          hidden={!context.open}
          data-state={context.open ? "open" : "closed"}
          className={cn("mild-menu", context.kind === "context" && "mild-context-menu", className)}
          {...rest}
          // After the props: the trigger's aria-controls names this id.
          id={context.contentId}
        >
          {children}
        </div>
      </Portal>
    );
  },
);
MenuContent.displayName = "MenuContent";

interface ItemBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Focusable (the arrow keys stop on it) but cannot be activated. */
  disabled?: boolean;
  /** The text typeahead matches. Default: the item's text. */
  textValue?: string;
}

export interface MenuItemProps extends ItemBaseProps {
  /** Called when the item is activated (click, Enter, Space). The menu then closes. */
  onSelect?: () => void;
  /** A keyboard shortcut shown at the end (decorative: wire the shortcut yourself). */
  shortcut?: React.ReactNode;
  /** Danger styling, for destructive actions. */
  destructive?: boolean;
  /** Indent the label to line up with checkbox and radio items. */
  inset?: boolean;
}

/* Items are `div`s with a menu role: the primitive gives them focus and handles every key
   (jsx-a11y cannot see that), so their only handler is the click the primitive sends. */

/** A `menuitem`. */
export const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(
  (
    {
      onSelect,
      shortcut,
      destructive = false,
      inset = false,
      disabled = false,
      textValue,
      className,
      onClick,
      children,
      ...rest
    },
    ref,
  ) => (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <div
      ref={ref}
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-text-value={textValue}
      className={cn(
        "mild-menu__item",
        destructive && "mild-menu__item--destructive",
        inset && "mild-menu__item--inset",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!disabled && !event.defaultPrevented) onSelect?.();
      }}
      {...rest}
    >
      {children}
      {shortcut !== undefined && (
        <span className="mild-menu__shortcut" aria-hidden="true">
          {shortcut}
        </span>
      )}
    </div>
  ),
);
MenuItem.displayName = "MenuItem";

export interface MenuCheckboxItemProps extends ItemBaseProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** A `menuitemcheckbox`: toggles in place (Space, click); Enter toggles and closes the menu. */
export const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      textValue,
      className,
      onClick,
      children,
      ...rest
    },
    ref,
  ) => {
    const [isChecked, setChecked] = useControllableState(checked, defaultChecked, onCheckedChange);
    return (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <div
        ref={ref}
        role="menuitemcheckbox"
        tabIndex={-1}
        aria-checked={isChecked}
        aria-disabled={disabled || undefined}
        data-text-value={textValue}
        className={cn("mild-menu__item", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled && !event.defaultPrevented) setChecked(!isChecked);
        }}
        {...rest}
      >
        <span className="mild-menu__indicator" aria-hidden="true">
          {isChecked && <CheckIcon />}
        </span>
        {children}
      </div>
    );
  },
);
MenuCheckboxItem.displayName = "MenuCheckboxItem";

interface RadioGroupContextValue {
  value: string | null;
  setValue: (value: string) => void;
}

const MenuRadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A visible label for the group, which also names it. */
  label?: React.ReactNode;
}

function Group({
  label,
  className,
  children,
  ...rest
}: MenuGroupProps & { groupRef: React.Ref<HTMLDivElement> }) {
  const labelId = React.useId();
  const { groupRef, ...props } = rest;
  return (
    <div
      ref={groupRef}
      role="group"
      aria-labelledby={label !== undefined ? labelId : undefined}
      className={cn("mild-menu__group", className)}
      {...props}
    >
      {label !== undefined && (
        <div id={labelId} role="presentation" className="mild-menu__label">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

/** A `group` of items, optionally with a visible label that names it. */
export const MenuGroup = React.forwardRef<HTMLDivElement, MenuGroupProps>((props, ref) => (
  <Group {...props} groupRef={ref} />
));
MenuGroup.displayName = "MenuGroup";

export interface MenuRadioGroupProps extends Omit<MenuGroupProps, "defaultValue"> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

/** A group of `MenuRadioItem`s, one of them checked. */
export const MenuRadioGroup = React.forwardRef<HTMLDivElement, MenuRadioGroupProps>(
  ({ value, defaultValue = null, onValueChange, children, ...rest }, ref) => {
    const [current, setCurrent] = useControllableState<string | null>(
      value,
      defaultValue,
      onValueChange as ((value: string | null) => void) | undefined,
    );
    const context = React.useMemo(
      () => ({ value: current, setValue: (next: string) => setCurrent(next) }),
      [current, setCurrent],
    );
    return (
      <MenuRadioGroupContext.Provider value={context}>
        <Group {...rest} groupRef={ref}>
          {children}
        </Group>
      </MenuRadioGroupContext.Provider>
    );
  },
);
MenuRadioGroup.displayName = "MenuRadioGroup";

export interface MenuRadioItemProps extends ItemBaseProps {
  value: string;
}

/** A `menuitemradio` of a `MenuRadioGroup`: checks itself in place (Space, click). */
export const MenuRadioItem = React.forwardRef<HTMLDivElement, MenuRadioItemProps>(
  ({ value, disabled = false, textValue, className, onClick, children, ...rest }, ref) => {
    const group = React.useContext(MenuRadioGroupContext);
    if (!group) throw new Error("<MenuRadioItem> must be rendered inside <MenuRadioGroup>.");
    const checked = group.value === value;
    return (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <div
        ref={ref}
        role="menuitemradio"
        tabIndex={-1}
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        data-text-value={textValue}
        className={cn("mild-menu__item", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled && !event.defaultPrevented) group.setValue(value);
        }}
        {...rest}
      >
        <span className="mild-menu__indicator" aria-hidden="true">
          {checked && <DotIcon />}
        </span>
        {children}
      </div>
    );
  },
);
MenuRadioItem.displayName = "MenuRadioItem";

export type MenuLabelProps = React.HTMLAttributes<HTMLDivElement>;

/** A heading inside a menu. To name a group, prefer `MenuGroup`'s `label`. */
export const MenuLabel = React.forwardRef<HTMLDivElement, MenuLabelProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} role="presentation" className={cn("mild-menu__label", className)} {...rest} />
  ),
);
MenuLabel.displayName = "MenuLabel";

export type MenuSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

/** A `separator` between groups of items. */
export const MenuSeparator = React.forwardRef<HTMLDivElement, MenuSeparatorProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} role="separator" className={cn("mild-menu__separator", className)} {...rest} />
  ),
);
MenuSeparator.displayName = "MenuSeparator";

interface SubContextValue {
  triggerId: string;
  contentId: string;
}

const MenuSubContext = React.createContext<SubContextValue | null>(null);

function useSubContext(part: string): SubContextValue {
  const context = React.useContext(MenuSubContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <MenuSub>.`);
  return context;
}

export interface MenuSubProps {
  /** A `MenuSubTrigger`, then a `MenuSubContent`. */
  children?: React.ReactNode;
}

/** A submenu: an item that opens another menu beside it. */
export function MenuSub({ children }: MenuSubProps): React.ReactElement {
  const id = React.useId();
  const context = React.useMemo(
    () => ({ triggerId: `${id}-trigger`, contentId: `${id}-content` }),
    [id],
  );
  return <MenuSubContext.Provider value={context}>{children}</MenuSubContext.Provider>;
}
MenuSub.displayName = "MenuSub";

export type MenuSubTriggerProps = ItemBaseProps;

/**
 * The item that opens a submenu (`aria-haspopup="menu"`): ArrowRight, Enter, Space, a click or
 * a hover open it. The primitive keeps its `aria-expanded` up to date.
 */
export const MenuSubTrigger = React.forwardRef<HTMLDivElement, MenuSubTriggerProps>(
  ({ disabled = false, textValue, className, children, ...rest }, ref) => {
    const sub = useSubContext("MenuSubTrigger");
    return (
      <div
        ref={ref}
        id={sub.triggerId}
        role="menuitem"
        tabIndex={-1}
        aria-haspopup="menu"
        aria-expanded="false"
        aria-controls={sub.contentId}
        aria-disabled={disabled || undefined}
        data-text-value={textValue}
        className={cn("mild-menu__item", "mild-menu__sub-trigger", className)}
        {...rest}
      >
        {children}
        <span className="mild-menu__chevron" aria-hidden="true">
          <ChevronRightIcon />
        </span>
      </div>
    );
  },
);
MenuSubTrigger.displayName = "MenuSubTrigger";

export type MenuSubContentProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The submenu (`role="menu"`, named by its item), in a `Portal`. The primitive shows, hides
 * and places it; it renders hidden.
 */
export const MenuSubContent = React.forwardRef<HTMLDivElement, MenuSubContentProps>(
  ({ className, children, ...rest }, ref) => {
    const sub = useSubContext("MenuSubContent");
    return (
      <Portal>
        <div
          ref={ref}
          id={sub.contentId}
          role="menu"
          tabIndex={-1}
          aria-labelledby={sub.triggerId}
          hidden
          data-state="closed"
          className={cn("mild-menu", className)}
          {...rest}
        >
          {children}
        </div>
      </Portal>
    );
  },
);
MenuSubContent.displayName = "MenuSubContent";
