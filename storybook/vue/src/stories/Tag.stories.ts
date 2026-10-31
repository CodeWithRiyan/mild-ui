import type { Meta, StoryObj } from "@storybook/vue3";
import { Tag } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Tag> = {
  title: "Data Display/Tag",
  component: Tag,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A label that can be removed. With `closable` it renders a real close button named after the label ("Remove Design"), so Enter and Space remove it. Pattern: [WAI-ARIA APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/).',
      },
    },
  },
  argTypes: {
    variant: { control: "radio", options: ["subtle", "solid", "outline"] },
    colorScheme: {
      control: "select",
      options: ["gray", "primary", "success", "warning", "danger", "info"],
    },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    pill: { control: "boolean" },
    closable: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;

type Story = StoryObj<typeof Tag>;

export const Default: Story = {
  render: (args) => ({
    components: { Tag },
    setup: () => ({ args }),
    template: '<Tag v-bind="args">Design</Tag>',
  }),
};

export const Removable: Story = {
  render: () => ({
    components: { Tag },
    setup() {
      const tags = ref(["Design", "Engineering", "Research"]);
      const remove = (tag: string) => (tags.value = tags.value.filter((t) => t !== tag));
      return { tags, remove };
    },
    template: `
      <div class="flex flex-wrap gap-2">
        <Tag v-for="tag in tags" :key="tag" closable color-scheme="primary" @close="remove(tag)">{{ tag }}</Tag>
        <Tag variant="solid" pill>Static</Tag>
        <Tag closable disabled>Disabled</Tag>
      </div>
    `,
  }),
};
