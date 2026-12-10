import type { Meta, StoryObj } from "@storybook/react";
import {
  Button,
  Input,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Text,
  type PopoverProps,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A panel anchored to its trigger: a non-modal dialog (`role="dialog"`, named by the trigger). The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; opening moves focus into the panel; Escape, a click outside or (unless `trapFocus`) focus leaving it closes it, and focus returns to the trigger. It flips to the other side and shifts to stay in the viewport, and shares the overlay stack with dialogs and menus (Escape closes the topmost). Behaviour from `@mild-ui/primitives/popover`; keyboard tests: `packages/test-cases/src/keyboard/popover.keys.ts` and `packages/react/src/components/Popover/Popover.test.tsx`.',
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
    onOpenChange: { action: "openChange" },
  },
  args: { placement: "bottom" },
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

function FiltersPopover({ arrow = false, ...props }: PopoverProps & { arrow?: boolean }) {
  return (
    <Popover {...props}>
      <PopoverTrigger>
        <Button variant="outline">Filters</Button>
      </PopoverTrigger>
      <PopoverContent arrow={arrow} className="w-72">
        <div className="flex flex-col gap-3">
          <Text as="p" fontWeight="medium">
            Filter invoices
          </Text>
          <div className="flex flex-col gap-1">
            <Label htmlFor="popover-customer">Customer</Label>
            <Input id="popover-customer" placeholder="Any customer" />
          </div>
          <div className="flex justify-end gap-2">
            <PopoverClose>
              <Button size="sm" variant="ghost">
                Cancel
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button size="sm">Apply</Button>
            </PopoverClose>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const Default = {
  render: (args) => <FiltersPopover {...args} />,
} satisfies Story;

/** Open, with an arrow pointing at the trigger. */
export const Open = {
  render: (args) => (
    <div className="h-72">
      <FiltersPopover {...args} defaultOpen arrow />
    </div>
  ),
} satisfies Story;

/** Tab and Shift+Tab stay inside the panel; focus cannot wander off and close it. */
export const TrapFocus = {
  name: "Trap focus",
  render: (args) => <FiltersPopover {...args} trapFocus />,
} satisfies Story;
