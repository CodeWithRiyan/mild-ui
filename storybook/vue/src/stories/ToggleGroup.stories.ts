import type { Meta, StoryObj } from "@storybook/vue3";
import { ToggleGroup, ToggleGroupItem } from "@mild-ui/vue";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-vue-next";
import { ref } from "vue";

const meta: Meta<typeof ToggleGroup> = {
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s. One tab stop; ArrowLeft/Right/Up/Down move focus (wrapping), Home and End jump to the ends, Enter and Space press the focused item. Driven by `@mild-ui/primitives/toggle-group`; patterns: [WAI-ARIA APG button (toggle)](https://www.w3.org/WAI/ARIA/apg/patterns/button/) and [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/). Keyboard tests: `ToggleGroup/ToggleGroup.keyboard.test.ts`.',
      },
    },
  },
  argTypes: {
    type: { control: "radio", options: ["single", "multiple"] },
    variant: { control: "radio", options: ["ghost", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    attached: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;

type Story = StoryObj<typeof ToggleGroup>;

export const Single: Story = {
  name: "Single",
  render: () => ({
    components: { ToggleGroup, ToggleGroupItem, AlignLeftIcon, AlignCenterIcon, AlignRightIcon },
    setup() {
      const align = ref<string | null>("left");
      return { align };
    },
    template: `
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Alignment" v-model="align" attached variant="outline">
          <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ align ?? "none" }}</output>
      </div>
    `,
  }),
};

export const Multiple: Story = {
  name: "Multiple",
  render: () => ({
    components: { ToggleGroup, ToggleGroupItem, BoldIcon, ItalicIcon, UnderlineIcon },
    setup() {
      const format = ref<string[]>(["bold"]);
      return { format };
    },
    template: `
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Format" type="multiple" v-model="format">
          <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline" disabled><UnderlineIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ format.join(", ") || "none" }}</output>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { ToggleGroup, ToggleGroupItem, BoldIcon, ItalicIcon },
    template: `
      <ToggleGroup aria-label="Format" disabled>
        <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon :size="16" /></ToggleGroupItem>
      </ToggleGroup>
    `,
  }),
};
