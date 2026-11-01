import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from "@mild-ui/react";

const meta = {
  title: "Actions/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Copies a string to the clipboard and confirms it with an icon change and a polite live region; `onCopyError` runs when the browser refuses. Clipboard and timer from `@mild-ui/primitives/copy`; tests: `packages/react/src/components/CopyButton/CopyButton.test.tsx`.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "outline", "ghost"] },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    disabled: { control: "boolean" },
  },
  args: { value: "npm install @mild-ui/react" },
} satisfies Meta<typeof CopyButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithText = { args: { children: "Copy command" } } satisfies Story;

/** Nothing to copy yet: the button is disabled. */
export const Empty = { args: { value: "", disabled: true } } satisfies Story;

/** The confirmation state: click it, or see the icon and the announced text. */
export const Loading = { args: { children: "Copy command", resetDelay: 60000 } } satisfies Story;

/** The clipboard is refused: the button reports the failure. */
export const ErrorState = {
  args: { children: "Copy command", errorLabel: "Copy failed, select the text by hand" },
  play: async ({ canvasElement }) => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    document.execCommand = () => false;
    canvasElement.querySelector("button")?.click();
  },
} satisfies Story;
