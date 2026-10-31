// packages/vue/src/composables/usePickerLayer.ts
import { watch, type WatchSource } from "vue";
import { trapTabKey } from "@mild-ui/primitives/calendar";
import { createOverlayLayer, type OverlayDismissReason } from "@mild-ui/primitives/portal";
import { createPositioner } from "@mild-ui/primitives/positioner";

/**
 * Anchors a picker's popup to its trigger and joins the overlay stack while both exist: the popup
 * flips and shifts to stay in view, Tab stays inside it, and Escape or a press outside dismisses
 * it (only the topmost layer reacts, so a picker inside a dialog closes before the dialog does).
 */
export function usePickerLayer(
  trigger: WatchSource<HTMLElement | null>,
  panel: WatchSource<HTMLElement | null>,
  onDismiss: (reason: OverlayDismissReason) => void,
): void {
  watch(
    [trigger, panel],
    ([reference, floating], _previous, onCleanup) => {
      if (!reference || !floating) return;
      const positioner = createPositioner({ reference, floating, placement: "bottom-start" });
      const layer = createOverlayLayer({ element: floating, ignore: [reference], onDismiss });
      const keepTabInside = (event: KeyboardEvent): void => void trapTabKey(event, floating);
      floating.addEventListener("keydown", keepTabInside);
      void positioner.update();
      onCleanup(() => {
        floating.removeEventListener("keydown", keepTabInside);
        layer.destroy();
        positioner.destroy();
      });
    },
    { immediate: true, flush: "post" },
  );
}
