import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button, Portal } from "@mild-ui/react";

const meta = {
  title: "Overlay/Portal",
  component: Portal,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Renders its children into another part of the document (the body by default) so an overlay escapes clipping and stacking contexts. `container` takes an element or a CSS selector (a selector that matches nothing falls back to the body); `disabled` renders in place. Portals mount after hydration, so nothing renders on the server. The overlay stack in `@mild-ui/primitives/portal` is what Popover and Menu layers build on: only the topmost layer reacts to Escape and outside presses.",
      },
    },
  },
  argTypes: {
    container: { control: "text" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Portal>;

export default meta;

type Story = StoryObj<typeof meta>;

const clipStyle = { overflow: "hidden", height: "3rem", width: "16rem", border: "1px solid" };

function ClippedDemo({ disabled }: { disabled: boolean }) {
  const [show, setShow] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" onClick={() => setShow((value) => !value)}>
        {show ? "Hide" : "Show"} layer
      </Button>
      <div style={clipStyle}>
        {show && (
          <Portal disabled={disabled}>
            <div
              role="note"
              style={{ position: disabled ? "static" : "fixed", top: "1rem", right: "1rem" }}
            >
              {disabled ? "Rendered in place: clipped by its parent" : "Rendered in the body"}
            </div>
          </Portal>
        )}
      </div>
    </div>
  );
}

export const Default = {
  render: () => <ClippedDemo disabled={false} />,
} satisfies Story;

export const Disabled = {
  render: () => <ClippedDemo disabled />,
} satisfies Story;

export const CustomContainer = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div id="portal-story-root" style={{ border: "1px dashed", padding: "0.5rem" }}>
        Container
      </div>
      <Portal container="#portal-story-root">
        <p>Mounted inside the container</p>
      </Portal>
    </div>
  ),
} satisfies Story;
