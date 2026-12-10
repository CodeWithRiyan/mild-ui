import type { Meta, StoryObj } from "@storybook/vue3";
import { TagsInput, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof TagsInput> = {
  title: "Components/TagsInput",
  component: TagsInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Tags typed into a field: Enter or a comma adds one, Backspace in the empty input removes the last, a paste of "a, b, c" adds three. A duplicate, a tag past `max` or one `validate` refuses is not added, and a polite status says why. Behaviour from `@mild-ui/primitives/tags-input`; keyboard contract: `packages/test-cases/src/keyboard/tags-input.keys.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    max: { control: "number" },
    allowDuplicates: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: ["design", "tokens"] },
};

export default meta;

type Story = StoryObj<typeof TagsInput>;

export const Default: Story = {
  render: (args) => ({
    components: { TagsInput },
    setup: () => ({ args }),
    template:
      '<div class="w-80"><TagsInput v-bind="args" aria-label="Topics" placeholder="Add a topic" /></div>',
  }),
};

const emailCheck = (tag: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? null : `"${tag}" is not an email address.`;

/** At most three, each an email address: paste "a@x.io, b@y.io, nope". */
export const Rules: Story = {
  args: { defaultValue: ["ada@example.com"], max: 3, validate: emailCheck },
  render: (args) => ({
    components: { TagsInput },
    setup: () => ({ args }),
    template:
      '<div class="w-96"><TagsInput v-bind="args" aria-label="Invite" placeholder="Email, then Enter" /></div>',
  }),
};

export const States: Story = {
  render: () => ({
    components: { TagsInput },
    template: `
      <div class="flex flex-col gap-3 w-80">
        <TagsInput aria-label="Small" size="sm" :default-value="['one']" />
        <TagsInput aria-label="Invalid" invalid placeholder="At least one" />
        <TagsInput aria-label="Disabled" disabled :default-value="['locked']" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { TagsInput, Text },
    setup: () => ({ value: ref<string[]>(["react"]) }),
    template: `
      <div class="flex flex-col gap-2 w-80">
        <TagsInput v-model="value" aria-label="Skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    `,
  }),
};
