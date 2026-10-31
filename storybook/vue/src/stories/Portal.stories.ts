import type { Meta, StoryObj } from "@storybook/vue3";
import { Button, Portal } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Portal> = {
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
};

export default meta;

type Story = StoryObj<typeof Portal>;

const clippedTemplate = (disabled: boolean) => `
  <div class="flex flex-col gap-3">
    <Button variant="outline" @click="show = !show">{{ show ? "Hide" : "Show" }} layer</Button>
    <div style="overflow: hidden; height: 3rem; width: 16rem; border: 1px solid">
      <Portal v-if="show" :disabled="${disabled}">
        <div role="note" style="${disabled ? "" : "position: fixed; top: 1rem; right: 1rem"}">
          ${disabled ? "Rendered in place: clipped by its parent" : "Rendered in the body"}
        </div>
      </Portal>
    </div>
  </div>
`;

export const Default: Story = {
  render: () => ({
    components: { Portal, Button },
    setup: () => ({ show: ref(true) }),
    template: clippedTemplate(false),
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Portal, Button },
    setup: () => ({ show: ref(true) }),
    template: clippedTemplate(true),
  }),
};

export const CustomContainer: Story = {
  render: () => ({
    components: { Portal },
    template: `
      <div class="flex flex-col gap-3">
        <div id="portal-story-root" style="border: 1px dashed; padding: 0.5rem">Container</div>
        <Portal container="#portal-story-root"><p>Mounted inside the container</p></Portal>
      </div>
    `,
  }),
};
