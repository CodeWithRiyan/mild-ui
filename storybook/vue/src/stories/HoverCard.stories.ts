import type { Meta, StoryObj } from "@storybook/vue3";
import { Alert, HoverCard, Link, Spinner } from "@mild-ui/vue";

const meta: Meta<typeof HoverCard> = {
  title: "Overlay/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A preview that opens after a pause of the pointer on a trigger, or at once on keyboard focus, and stays while the pointer is on the trigger or the card. Escape and a press outside close it. Timing from `createHoverIntent` in `@mild-ui/primitives/popover`; tests: `packages/vue/src/components/HoverCard/HoverCard.test.ts`.",
      },
    },
  },
  argTypes: {
    placement: { control: "select", options: ["top", "bottom", "left", "right"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
    openDelay: { control: "number" },
    closeDelay: { control: "number" },
    disabled: { control: "boolean" },
  },
  args: { label: "Profile" },
};

export default meta;

type Story = StoryObj<typeof HoverCard>;

const trigger = '<template #trigger><Link href="#mild">@mild</Link></template>';

export const Default: Story = {
  render: (args) => ({
    components: { HoverCard, Link },
    setup: () => ({ args }),
    template: `
      <HoverCard v-bind="args">
        ${trigger}
        <p>The mild-ui design system. Accessible components for React and Vue.</p>
      </HoverCard>`,
  }),
};

export const Empty: Story = {
  render: (args) => ({
    components: { HoverCard, Link },
    setup: () => ({ args }),
    template: `<HoverCard v-bind="args" default-open>${trigger}<p>No preview available.</p></HoverCard>`,
  }),
};

export const Loading: Story = {
  render: (args) => ({
    components: { HoverCard, Link, Spinner },
    setup: () => ({ args }),
    template: `
      <HoverCard v-bind="args" default-open>
        ${trigger}
        <div aria-busy="true" class="flex items-center gap-2"><Spinner size="sm" /> Loading preview</div>
      </HoverCard>`,
  }),
};

export const ErrorState: Story = {
  render: (args) => ({
    components: { HoverCard, Link, Alert },
    setup: () => ({ args }),
    template: `
      <HoverCard v-bind="args" default-open>
        ${trigger}
        <Alert status="error" title="Could not load the preview" />
      </HoverCard>`,
  }),
};
