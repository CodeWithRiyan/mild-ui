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
          "A single disclosure: `CollapsibleTrigger` is a button with `aria-expanded` / `aria-controls` that shows or hides `CollapsibleContent`. Controlled through `v-model:open`, or uncontrolled with `defaultOpen`. Pattern: [WAI-ARIA APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/); keyboard tests: `packages/vue/src/components/Collapsible/Collapsible.test.ts`.",
      },
    },
  },
  argTypes: {
    defaultOpen: { control: "boolean" },
    disabled: { control: "boolean" },
    "onUpdate:open": { action: "update:open" },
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
      <div class="flex flex-col gap-3 w-96">
        <Collapsible v-model:open="open">
          <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
          <CollapsibleContent><Text as="p">Ships within 2 business days.</Text></CollapsibleContent>
        </Collapsible>
        <output class="text-sm">{{ open ? "open" : "closed" }}</output>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Collapsible, CollapsibleTrigger, CollapsibleContent, Text },
    template: `
      <Collapsible disabled class="w-96">
        <CollapsibleTrigger>Locked section</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">Not reachable while disabled.</Text></CollapsibleContent>
      </Collapsible>
    `,
  }),
};
