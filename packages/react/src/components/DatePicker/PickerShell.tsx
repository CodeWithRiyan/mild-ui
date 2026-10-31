// packages/react/src/components/DatePicker/PickerShell.tsx
//
// The trigger and popup shared by DatePicker, DateRangePicker and DateTimePicker: a button that
// opens a dialog anchored below it (APG date picker dialog), a hidden input for forms, an optional
// clear button, focus handling and dismissal. The pickers fill the popup with their own content.
import * as React from "react";
import { initialFocusTarget, type CalendarLabels } from "@mild-ui/primitives/calendar";
import type { PickerBaseProps } from "../../types";
import { usePickerLayer } from "../../hooks/usePickerLayer";
import { cn } from "../../utils";
import { datePickerTriggerVariants } from "../../utils/calendar";
import { Portal } from "../Portal";
import { CalendarIcon, ClockIcon, XIcon } from "../icons";

export interface PickerPanelApi {
  /** Closes the popup; focus returns to the trigger unless `restoreFocus` is `false`. */
  close: (restoreFocus?: boolean) => void;
}

export interface PickerShellProps extends Omit<PickerBaseProps, "labels"> {
  labels: CalendarLabels;
  /** Text for the picked value, or `null` while nothing is picked. */
  display: string | null;
  /** Value submitted through the hidden input. */
  hiddenValue: string;
  clearable?: boolean;
  onClear: () => void;
  icon?: "calendar" | "clock";
  children: (api: PickerPanelApi) => React.ReactNode;
}

function useOpenState(
  open: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: ((open: boolean) => void) | undefined,
): [boolean, (next: boolean) => void] {
  const [internal, setInternal] = React.useState(defaultOpen);
  const isOpen = open ?? internal;
  const setOpen = (next: boolean): void => {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return [isOpen, setOpen];
}

export const PickerShell = React.forwardRef<HTMLDivElement, PickerShellProps>((props, ref) => {
  const {
    labels,
    display,
    hiddenValue,
    clearable = false,
    onClear,
    icon = "calendar",
    children,
    size = "md",
    placeholder,
    disabled = false,
    invalid = false,
    name,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    triggerClassName,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    // Calendar options belong to the content, not to the wrapper element.
    locale: _locale,
    min: _min,
    max: _max,
    isDateDisabled: _isDateDisabled,
    firstDayOfWeek: _firstDayOfWeek,
    dir: _dir,
    defaultMonth: _defaultMonth,
    today: _today,
    ...rest
  } = props;

  const panelId = React.useId();
  const valueId = React.useId();
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [trigger, setTrigger] = React.useState<HTMLButtonElement | null>(null);
  const [panel, setPanel] = React.useState<HTMLDivElement | null>(null);

  const close = (restoreFocus = true): void => {
    setOpen(false);
    if (restoreFocus) trigger?.focus();
  };

  usePickerLayer(open ? trigger : null, open ? panel : null, (reason) =>
    close(reason === "escape"),
  );

  React.useEffect(() => {
    if (panel) initialFocusTarget(panel)?.focus();
  }, [panel]);

  const shown = display ?? placeholder ?? labels.placeholder;
  const Icon = icon === "clock" ? ClockIcon : CalendarIcon;

  return (
    <div ref={ref} className={cn("mild-date-picker", className)} {...rest}>
      <button
        ref={setTrigger}
        type="button"
        className={datePickerTriggerVariants({
          size,
          open,
          invalid,
          disabled,
          className: triggerClassName,
        })}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        data-invalid={invalid ? "" : undefined}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel ? `${ariaLabel}, ${shown}` : undefined}
        aria-labelledby={ariaLabelledBy && !ariaLabel ? `${ariaLabelledBy} ${valueId}` : undefined}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span
          id={valueId}
          className={display ? "mild-date-picker__value" : "mild-date-picker__placeholder"}
        >
          {shown}
        </span>
        <span className="mild-date-picker__icon" aria-hidden="true">
          <Icon />
        </span>
      </button>
      {clearable && display && !disabled && (
        <button
          type="button"
          className="mild-date-picker__clear"
          aria-label={labels.clear}
          onClick={() => {
            onClear();
            trigger?.focus();
          }}
        >
          <XIcon />
        </button>
      )}
      {name && <input type="hidden" name={name} value={hiddenValue} />}
      {open && (
        <Portal>
          <div
            ref={setPanel}
            id={panelId}
            role="dialog"
            className="mild-date-picker__panel"
            aria-label={ariaLabel ?? labels.chooseDate}
          >
            {children({ close })}
          </div>
        </Portal>
      )}
    </div>
  );
});

PickerShell.displayName = "PickerShell";
