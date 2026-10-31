import type { Meta, StoryObj } from "@storybook/react";
import { Avatar, AvatarGroup } from "@mild-ui/react";

const meta = {
  title: "Data Display/AvatarGroup",
  component: AvatarGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Overlaps avatars and replaces those beyond `max` with a "+N" avatar. Give it an `aria-label` that names the group. Static content: no keyboard interactions.',
      },
    },
  },
  argTypes: {
    max: { control: { type: "number", min: 1, max: 10 } },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl"] },
  },
  args: { max: 3, size: "md", "aria-label": "Assignees" },
} satisfies Meta<typeof AvatarGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <AvatarGroup {...args}>
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" />
      <Avatar name="Edsger Dijkstra" />
      <Avatar name="Barbara Liskov" />
    </AvatarGroup>
  ),
} satisfies Story;

export const NoOverflow = {
  render: () => (
    <AvatarGroup max={5} aria-label="Reviewers">
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
    </AvatarGroup>
  ),
} satisfies Story;
