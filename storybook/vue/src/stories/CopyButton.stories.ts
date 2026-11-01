import type { Meta, StoryObj } from "@storybook/vue3";
import { CopyButton } from "@mild-ui/vue";

const meta: Meta<typeof CopyButton> = {
  title: "Actions/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Copies a string to the clipboard and confirms it with an icon change and a polite live region; the `copyError` event fires when the browser refuses. Clipboard and timer from `@mild-ui/primitives/copy`; tests: `packages/vue/src/components/CopyButton/CopyButton.test.ts`.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "outline", "ghost"] },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    disabled: { control: "boolean" },
  },
  args: { value: "npm install @mild-ui/vue" },
};

export default meta;

type Story = StoryObj<typeof CopyButton>;

export const Default: Story = {};

export const WithText: Story = {
  render: (args) => ({
    components: { CopyButton },
    setup: () => ({ args }),
    template: `<CopyButton v-bind="args">Copy command</CopyButton>`,
  }),
};

/** Nothing to copy yet: the button is disabled. */
export const Empty: Story = { args: { value: "", disabled: true } };

/** The confirmation state: click it, or see the icon and the announced text. */
export const Loading: Story = {
  args: { resetDelay: 60000 },
  render: (args) => ({
    components: { CopyButton },
    setup: () => ({ args }),
    template: `<CopyButton v-bind="args">Copy command</CopyButton>`,
  }),
};

/** The clipboard is refused: the button reports the failure. */
export const ErrorState: Story = {
  args: { errorLabel: "Copy failed, select the text by hand" },
  render: (args) => ({
    components: { CopyButton },
    setup: () => ({ args }),
    template: `<CopyButton v-bind="args">Copy command</CopyButton>`,
  }),
  play: async ({ canvasElement }) => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    document.execCommand = () => false;
    canvasElement.querySelector("button")?.click();
  },
};
