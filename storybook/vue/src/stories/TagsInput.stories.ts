import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import { TagsInput } from "@mild-ui/vue";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const meta: Meta<typeof TagsInput> = {
  title: "Forms/TagsInput",
  component: TagsInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Free-text tags. Enter or a separator key adds the typed text, Backspace in the empty field removes the last tag, pasted lists are split. Rules from `@mild-ui/primitives/tags`. Tests: `packages/vue/src/components/TagsInput/TagsInput.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    addOnBlur: { control: "boolean" },
    allowDuplicates: { control: "boolean" },
    max: { control: "number" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onReject: { action: "reject" },
  },
  args: { placeholder: "Add a tag", "aria-label": "Tags" } as never,
  decorators: [() => ({ template: '<div style="width: 360px"><story /></div>' })],
};

export default meta;

type Story = StoryObj<typeof TagsInput>;

export const Default: Story = { args: { defaultValue: ["react", "vue"] } };

export const Emails: Story = {
  args: {
    "aria-label": "Recipients",
    placeholder: "Add an email",
    separators: [",", ";", " "],
    validate: (token: string) => EMAIL.test(token),
  } as never,
};

export const MaxThree: Story = { args: { max: 3, defaultValue: ["a", "b"] } };

export const Controlled: Story = {
  render: (args) => ({
    components: { TagsInput },
    setup() {
      const tags = ref<string[]>(["one"]);
      return { args, tags };
    },
    template: `
      <div class="flex flex-col gap-2">
        <TagsInput v-bind="args" v-model="tags" />
        <p class="text-sm">Value: {{ JSON.stringify(tags) }}</p>
      </div>`,
  }),
};

/** No tags yet: the placeholder shows. */
export const Empty: Story = { args: { defaultValue: [] } };

/** Tags are being saved: the field is read-only and busy. */
export const Loading: Story = {
  args: { readOnly: true, defaultValue: ["saving"], "aria-busy": true } as never,
};

/** A tag was refused: the field is flagged invalid and the message is linked. */
export const ErrorState: Story = {
  render: (args) => ({
    components: { TagsInput },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2">
        <TagsInput v-bind="args" invalid aria-describedby="tags-error" :default-value="[]" />
        <p id="tags-error" class="text-sm" role="alert">Add at least one tag.</p>
      </div>`,
  }),
};
