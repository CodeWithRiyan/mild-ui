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
          'Presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s with one tab stop and Arrow/Home/End keys, driven by `@mild-ui/primitives/toggle-group`; `v-model` holds the pressed value(s). Pattern: [WAI-ARIA APG toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) for the roving focus; keyboard tests: `packages/vue/src/components/ToggleGroup/ToggleGroup.test.ts`.',
      },
    },
  },
  argTypes: {
    variant: { control: "radio", options: ["ghost", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    attached: { control: "boolean" },
    loop: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: { defaultValue: "left" },
};

export default meta;

type Story = StoryObj<typeof ToggleGroup>;

export const Default: Story = {
  render: (args) => ({
    components: { ToggleGroup, ToggleGroupItem, AlignLeftIcon, AlignCenterIcon, AlignRightIcon },
    setup: () => ({ args }),
    template: `
      <ToggleGroup aria-label="Alignment" v-bind="args">
        <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
      </ToggleGroup>
    `,
  }),
};

export const Single: Story = {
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
