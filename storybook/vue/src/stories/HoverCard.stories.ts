import type { Meta, StoryObj } from "@storybook/vue3";
import { Avatar, HoverCard, HoverCardContent, HoverCardTrigger, Link, Text } from "@mild-ui/vue";

const meta: Meta<typeof HoverCard> = {
  title: "Overlay/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A preview of what a link leads to. It opens 700 ms after the pointer rests on the link (`openDelay`) or at once on keyboard focus, and closes 300 ms after the pointer leaves the link and the card (`closeDelay`), on blur, on Escape or on a click outside. A hover card is supplementary: touch and screen reader users may never see it, so it adds no ARIA relation to the link and must never hold the only copy of anything important. Link to a page that has it all. Behaviour from `@mild-ui/primitives/hover-card`.",
      },
    },
  },
  argTypes: {
    openDelay: { control: "number" },
    closeDelay: { control: "number" },
    placement: { control: "select", options: ["top", "bottom", "left", "right"] },
    "onUpdate:open": { action: "update:open" },
  },
  args: { openDelay: 700, closeDelay: 300 },
};

export default meta;

type Story = StoryObj<typeof HoverCard>;

const components = { Avatar, HoverCard, HoverCardContent, HoverCardTrigger, Link, Text };

const profile = (extra: string, arrow: boolean) => `
  <Text as="p">
    Written by
    <HoverCard v-bind="args" ${extra}>
      <HoverCardTrigger><Link href="#ada">@ada</Link></HoverCardTrigger>
      <HoverCardContent :arrow="${arrow}">
        <div class="flex gap-3">
          <Avatar name="Ada Lovelace" />
          <div class="flex flex-col gap-1">
            <Text as="p" font-weight="semibold">Ada Lovelace</Text>
            <Text as="p" font-size="sm" color="muted">Mathematician. Wrote the first program for the Analytical Engine.</Text>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
    in 1843.
  </Text>`;

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: profile("", false),
  }),
};

/** Open, with an arrow. */
export const Open: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<div class="h-56">${profile("default-open", true)}</div>`,
  }),
};
