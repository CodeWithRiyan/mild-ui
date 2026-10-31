import type { Meta, StoryObj } from "@storybook/vue3";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Collapsible> = {
  title: "Disclosure/Collapsible",
  component: Collapsible,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A single disclosure: a button with `aria-expanded` / `aria-controls` that shows or hides its content. Enter and Space toggle it. Controlled through `v-model:open`, or uncontrolled with `defaultOpen`. Pattern: [WAI-ARIA APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Keyboard tests: `Collapsible/Collapsible.keyboard.test.ts`.",
      },
    },
  },
  argTypes: {
    defaultOpen: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;

type Story = StoryObj<typeof Collapsible>;

export const Default: Story = {
  render: (args) => ({
    components: { Collapsible, CollapsibleTrigger, CollapsibleContent, Text },
    setup: () => ({ args }),
    template: `
      <Collapsible v-bind="args" class="w-96">
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">A single disclosure: a button with aria-expanded that shows or hides its content.</Text></CollapsibleContent>
      </Collapsible>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { Collapsible, CollapsibleTrigger, CollapsibleContent, Text },
    setup() {
      const open = ref(true);
      return { open };
    },
    template: `
      <Collapsible v-model:open="open" class="w-96">
        <CollapsibleTrigger>{{ open ? "Hide" : "Show" }} shipping</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">Ships in 2 days.</Text></CollapsibleContent>
      </Collapsible>
    `,
  }),
};
