// packages/react/src/hooks/usePickerLayer.ts
import * as React from "react";
import { trapTabKey } from "@mild-ui/primitives/calendar";
import { createOverlayLayer, type OverlayDismissReason } from "@mild-ui/primitives/portal";
import { createPositioner } from "@mild-ui/primitives/positioner";

/**
 * Anchors a picker's popup to its trigger and joins the overlay stack while it is open: the popup
 * flips and shifts to stay in view, Tab stays inside it, and Escape or a press outside dismisses
 * it (only the topmost layer reacts, so a picker inside a dialog closes before the dialog does).
 */
export function usePickerLayer(
  trigger: HTMLElement | null,
  panel: HTMLElement | null,
  onDismiss: (reason: OverlayDismissReason) => void,
): void {
  const latest = React.useRef(onDismiss);
  latest.current = onDismiss;

  React.useEffect(() => {
    if (!trigger || !panel) return;
    const positioner = createPositioner({
      reference: trigger,
      floating: panel,
      placement: "bottom-start",
    });
    const layer = createOverlayLayer({
      element: panel,
      ignore: [trigger],
      onDismiss: (reason) => latest.current(reason),
    });
    const keepTabInside = (event: KeyboardEvent): void => void trapTabKey(event, panel);
    panel.addEventListener("keydown", keepTabInside);
    void positioner.update();
    return () => {
      panel.removeEventListener("keydown", keepTabInside);
      layer.destroy();
      positioner.destroy();
    };
  }, [trigger, panel]);
}
