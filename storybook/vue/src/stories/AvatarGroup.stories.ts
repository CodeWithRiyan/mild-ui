import type { Meta, StoryObj } from "@storybook/vue3";
import { Avatar, AvatarGroup } from "@mild-ui/vue";

const meta: Meta<typeof AvatarGroup> = {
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
  args: { max: 3, size: "md" },
};

export default meta;

type Story = StoryObj<typeof AvatarGroup>;

export const Default: Story = {
  render: (args) => ({
    components: { Avatar, AvatarGroup },
    setup: () => ({ args }),
    template: `
      <AvatarGroup v-bind="args" aria-label="Assignees">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Edsger Dijkstra" />
        <Avatar name="Barbara Liskov" />
      </AvatarGroup>
    `,
  }),
};

export const NoOverflow: Story = {
  render: () => ({
    components: { Avatar, AvatarGroup },
    template: `
      <AvatarGroup :max="5" aria-label="Reviewers">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
      </AvatarGroup>
    `,
  }),
};
