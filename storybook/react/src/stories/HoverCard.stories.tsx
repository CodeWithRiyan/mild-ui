import type { Meta, StoryObj } from "@storybook/react";
import {
  Avatar,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Link,
  Text,
  type HoverCardProps,
} from "@mild-ui/react";

const meta = {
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
    onOpenChange: { action: "openChange" },
  },
  args: { openDelay: 700, closeDelay: 300 },
} satisfies Meta<typeof HoverCard>;

export default meta;

type Story = StoryObj<typeof meta>;

function Profile(props: HoverCardProps & { arrow?: boolean }) {
  const { arrow, ...rest } = props;
  return (
    <Text as="p">
      Written by{" "}
      <HoverCard {...rest}>
        <HoverCardTrigger>
          <Link href="#ada">@ada</Link>
        </HoverCardTrigger>
        <HoverCardContent arrow={arrow}>
          <div className="flex gap-3">
            <Avatar name="Ada Lovelace" />
            <div className="flex flex-col gap-1">
              <Text as="p" fontWeight="semibold">
                Ada Lovelace
              </Text>
              <Text as="p" fontSize="sm" color="muted">
                Mathematician. Wrote the first program for the Analytical Engine.
              </Text>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      in 1843.
    </Text>
  );
}

export const Default = {
  render: (args) => <Profile {...args} />,
} satisfies Story;

/** Open, with an arrow. */
export const Open = {
  render: (args) => (
    <div className="h-56">
      <Profile {...args} defaultOpen arrow />
    </div>
  ),
} satisfies Story;
