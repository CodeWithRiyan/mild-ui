// Keyboard contract of <HoverCard>: keyboard focus on the link opens the card at once (no hover
// delay), focus stays on the link, and Escape closes the card. Rendered like the shared cases.
import type { ComponentKeyboard } from "../types";

const link = { role: "link", name: "@ada" };
const card = (state: "open" | "closed") => ({
  selector: ".mild-hover-card",
  attributes: { "data-state": state },
});

export const hoverCardKeys: ComponentKeyboard = {
  component: "HoverCard",
  scenarios: [
    {
      name: "focus opens the card, Escape closes it and leaves focus on the link",
      props: {},
      handlers: ["onOpenChange"],
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: link, state: [card("open")], lastCall: { onOpenChange: true } },
        },
        {
          key: "Escape",
          expect: { focus: link, state: [card("closed")], lastCall: { onOpenChange: false } },
        },
      ],
    },
  ],
};

export default hoverCardKeys;
