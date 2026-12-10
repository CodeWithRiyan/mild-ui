import type { Meta, StoryObj } from "@storybook/vue3";
import {
  Button,
  Input,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Text,
} from "@mild-ui/vue";

const meta: Meta<typeof Popover> = {
  title: "Overlay/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A panel anchored to its trigger: a non-modal dialog (`role="dialog"`, named by the trigger). The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; opening moves focus into the panel; Escape, a click outside or (unless `trapFocus`) focus leaving it closes it, and focus returns to the trigger (`v-model:open`). It flips to the other side and shifts to stay in the viewport, and shares the overlay stack with dialogs and menus (Escape closes the topmost). Behaviour from `@mild-ui/primitives/popover`; keyboard tests: `packages/test-cases/src/keyboard/popover.keys.ts` and `packages/vue/src/components/Popover/Popover.test.ts`.',
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: [
        "top",
        "top-start",
        "top-end",
        "bottom",
        "bottom-start",
        "bottom-end",
        "left",
        "right",
      ],
    },
    trapFocus: { control: "boolean" },
    closeOnEscape: { control: "boolean" },
    closeOnOutsideClick: { control: "boolean" },
    "onUpdate:open": { action: "update:open" },
  },
  args: { placement: "bottom" },
};

export default meta;

type Story = StoryObj<typeof Popover>;

const components = {
  Button,
  Input,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Text,
};

const panel = (arrow: boolean) => `
  <PopoverTrigger><Button variant="outline">Filters</Button></PopoverTrigger>
  <PopoverContent :arrow="${arrow}" class="w-72">
    <div class="flex flex-col gap-3">
      <Text as="p" font-weight="medium">Filter invoices</Text>
      <div class="flex flex-col gap-1">
        <Label for="popover-customer">Customer</Label>
        <Input id="popover-customer" placeholder="Any customer" />
      </div>
      <div class="flex justify-end gap-2">
        <PopoverClose><Button size="sm" variant="ghost">Cancel</Button></PopoverClose>
        <PopoverClose><Button size="sm">Apply</Button></PopoverClose>
      </div>
    </div>
  </PopoverContent>`;

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<Popover v-bind="args">${panel(false)}</Popover>`,
  }),
};

/** Open, with an arrow pointing at the trigger. */
export const Open: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<div class="h-72"><Popover v-bind="args" default-open>${panel(true)}</Popover></div>`,
  }),
};

/** Tab and Shift+Tab stay inside the panel; focus cannot wander off and close it. */
export const TrapFocus: Story = {
  name: "Trap focus",
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<Popover v-bind="args" trap-focus>${panel(false)}</Popover>`,
  }),
};
