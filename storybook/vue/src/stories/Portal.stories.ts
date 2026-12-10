import type { Meta, StoryObj } from "@storybook/vue3";
import { Button, Card, CardBody, Portal, Text } from "@mild-ui/vue";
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
          "Moves its content to another part of the document (`body` by default, or `to`: a selector or an element) with `<Teleport>`, so an overlay escapes the `overflow: hidden` and stacking context of where it is declared. The content stays in the Vue tree: provide/inject and events work as if it were rendered in place. A teleport's target only exists in the browser, so `Portal` renders nothing on the server and teleports once mounted; `disabled` renders the content in place. `Dialog` and `AlertDialog` render through it.",
      },
    },
  },
  argTypes: {
    disabled: { control: "boolean" },
    to: { control: false },
  },
  args: { disabled: false },
};

export default meta;

type Story = StoryObj<typeof Portal>;

/** A note pinned to the bottom of the page: it is a child of `<body>`, not of the story. */
export const Default: Story = {
  render: (args) => ({
    components: { Portal, Text },
    setup: () => ({ args }),
    template: `
      <div class="overflow-hidden w-72 h-24 border border-dashed rounded p-3">
        <Text as="p" font-size="sm">
          This box clips its content. The note below the story is declared inside it, and rendered
          into the body.
        </Text>
        <Portal v-bind="args">
          <div
            role="note"
            class="fixed bottom-4 left-1/2 -translate-x-1/2 rounded border px-3 py-2 text-sm bg-[var(--mild-background)] text-[var(--mild-foreground)]"
          >
            Rendered through a Portal
          </div>
        </Portal>
      </div>
    `,
  }),
};

/** `to` picks the destination: here, the second card. */
export const CustomContainer: Story = {
  name: "Custom container",
  render: () => ({
    components: { Button, Card, CardBody, Portal, Text },
    setup() {
      const count = ref(0);
      return { count };
    },
    template: `
      <div class="flex gap-6 items-start">
        <Card>
          <CardBody>
            <Text as="p" font-size="sm" class="mb-3">
              The button lives here; its count renders in the other card.
            </Text>
            <Button size="sm" @click="count++">Add one</Button>
            <Portal to="#portal-story-target">
              <Text as="p" font-size="sm">Count: {{ count }}</Text>
            </Portal>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div id="portal-story-target" data-testid="portal-target" />
          </CardBody>
        </Card>
      </div>
    `,
  }),
};

/** `disabled` renders the content where it is declared. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { Portal, Text },
    setup: () => ({ args }),
    template: `
      <div class="overflow-hidden w-72 border border-dashed rounded p-3">
        <Portal v-bind="args">
          <Text as="p" font-size="sm">Rendered in place</Text>
        </Portal>
      </div>
    `,
  }),
};
