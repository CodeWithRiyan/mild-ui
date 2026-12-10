import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Tag } from "@mild-ui/react";

const meta = {
  title: "Data Display/Tag",
  component: Tag,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A label that can be removed. With `onClose` it renders a close button: a real button named after the label (`closeLabel` overrides the name). Static text is `Badge`.",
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
    disabled: { control: "boolean" },
    onClose: { action: "close" },
  },
  args: { children: "Design" },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function RemovableDemo() {
  const [tags, setTags] = useState(["Design", "Engineering", "Research"]);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Tag
          key={tag}
          colorScheme="primary"
          onClose={() => setTags((current) => current.filter((t) => t !== tag))}
        >
          {tag}
        </Tag>
      ))}
      <Tag variant="solid" pill>
        Static
      </Tag>
      <Tag onClose={() => undefined} disabled>
        Disabled
      </Tag>
    </div>
  );
}

export const Removable = {
  render: () => <RemovableDemo />,
} satisfies Story;
