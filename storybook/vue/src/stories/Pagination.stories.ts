import type { Meta, StoryObj } from "@storybook/vue3";
import { Pagination } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Pagination> = {
  title: "Navigation/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Page navigation in a `nav` landmark. `mode="page"` shows numbered buttons with ellipses and marks the current page with `aria-current="page"`; `mode="cursor"` shows only previous and next, for APIs that page by cursor. The page changes are announced in a polite live region. Page logic lives in `@mild-ui/primitives/pagination`. Tests: `Pagination/Pagination.test.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    mode: { control: "radio", options: ["page", "cursor"] },
    disabled: { control: "boolean" },
    loading: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { pageCount: 20, defaultPage: 8 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj<typeof Pagination>;

const render: Story["render"] = (args) => ({
  components: { Pagination },
  setup: () => ({ args }),
  template: '<Pagination v-bind="args" />',
});

export const Default: Story = { render };

export const Sizes: Story = {
  render: () => ({
    components: { Pagination },
    template: `
      <div class="flex flex-col gap-3">
        <Pagination size="sm" :page-count="10" :default-page="3" label="Small" />
        <Pagination size="md" :page-count="10" :default-page="3" label="Medium" />
        <Pagination size="lg" :page-count="10" :default-page="3" label="Large" />
      </div>
    `,
  }),
};

export const WiderRange: Story = {
  render,
  args: { siblings: 2, boundaries: 2, pageCount: 40, defaultPage: 20 },
};

export const Controlled: Story = {
  render: () => ({
    components: { Pagination },
    setup: () => ({ page: ref(3) }),
    template: `
      <div class="flex flex-col items-center gap-2">
        <Pagination :page-count="12" v-model="page" />
        <output class="text-sm">Showing results for page {{ page }}</output>
      </div>
    `,
  }),
};

/** For APIs that return an opaque cursor instead of page numbers. */
export const Cursor: Story = {
  render: () => ({
    components: { Pagination },
    setup: () => ({ cursor: ref(0), last: 3 }),
    template: `
      <div class="flex flex-col items-center gap-2">
        <Pagination
          mode="cursor"
          label="Results"
          :has-previous="cursor > 0"
          :has-next="cursor < last"
          @previous="cursor--"
          @next="cursor++"
        />
        <output class="text-sm">Cursor: c{{ cursor }}</output>
      </div>
    `,
  }),
};

export const Disabled: Story = { render, args: { disabled: true } };

/** No results: one page, nowhere to go. */
export const Empty: Story = { render, args: { pageCount: 1, defaultPage: 1 } };

/** The next page is on its way: the controls are disabled and the navigation is marked busy. */
export const Loading: Story = { render, args: { loading: true } };

/** The page failed to load: the controls stay usable so the reader can try again or go back. */
export const Error: Story = {
  render: () => ({
    components: { Pagination },
    template: `
      <div class="flex flex-col items-center gap-2">
        <p role="alert" class="text-sm">Page 8 could not be loaded.</p>
        <Pagination :page-count="20" :default-page="8" />
      </div>
    `,
  }),
};
