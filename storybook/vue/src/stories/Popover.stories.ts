import type { Meta, StoryObj } from "@storybook/vue3";
import { Alert, Button, Popover, Spinner } from "@mild-ui/vue";

const meta: Meta<typeof Popover> = {
  title: "Overlay/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A non-modal dialog anchored to a trigger ([APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)). Click toggles it; focus moves in, and Escape, a press outside or tabbing out closes it and returns focus to the trigger. It flips to the opposite side and shifts along the edge to stay in view. Behaviour from `@mild-ui/primitives/popover`, placement from `/positioner`, layering from `/portal`; tests: `packages/vue/src/components/Popover/Popover.test.ts`.",
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["top", "bottom", "left", "right", "bottom-start", "bottom-end"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
    offset: { control: "number" },
    closeOnEscape: { control: "boolean" },
    closeOnOutsidePress: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: { label: "Details" },
};

export default meta;

type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  render: (args) => ({
    components: { Popover, Button },
    setup: () => ({ args }),
    template: `
      <Popover v-bind="args">
        <template #trigger><Button variant="outline">Open popover</Button></template>
        <p>Anything goes in here: text, forms, links.</p>
      </Popover>`,
  }),
};

export const Placements: Story = {
  render: (args) => ({
    components: { Popover, Button },
    setup: () => ({ args }),
    template: `
      <div class="flex items-center gap-6 p-24">
        <Popover v-for="side in ['top', 'bottom', 'left', 'right']" :key="side" v-bind="args" :placement="side">
          <template #trigger><Button>{{ side }}</Button></template>
          <p>Opens on the {{ side }} when there is room.</p>
        </Popover>
      </div>`,
  }),
};

export const Empty: Story = {
  render: (args) => ({
    components: { Popover, Button },
    setup: () => ({ args }),
    template: `
      <Popover v-bind="args" default-open>
        <template #trigger><Button variant="outline">Open popover</Button></template>
        <p>Nothing to show yet.</p>
      </Popover>`,
  }),
};

export const Loading: Story = {
  render: (args) => ({
    components: { Popover, Button, Spinner },
    setup: () => ({ args }),
    template: `
      <Popover v-bind="args" default-open>
        <template #trigger><Button variant="outline">Open popover</Button></template>
        <div aria-busy="true" class="flex items-center gap-2"><Spinner size="sm" /> Loading details</div>
      </Popover>`,
  }),
};

export const ErrorState: Story = {
  render: (args) => ({
    components: { Popover, Button, Alert },
    setup: () => ({ args }),
    template: `
      <Popover v-bind="args" default-open>
        <template #trigger><Button variant="outline">Open popover</Button></template>
        <Alert status="error" title="Could not load the details" />
      </Popover>`,
  }),
};
