import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import { Button, Card, CardBody, Portal, Text } from "@mild-ui/react";

const meta = {
  title: "Overlay/Portal",
  component: Portal,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Renders its children into another part of the document (`document.body` by default, or `container`) with `createPortal`, so an overlay escapes the `overflow: hidden` and stacking context of where it is declared. The children stay in the React tree: context and events work as if they were rendered in place. Portals cannot be server-rendered, so `Portal` renders nothing on the server and mounts its children once the page is hydrated; `disabled` renders them in place. `Dialog` and `AlertDialog` render through it.",
      },
    },
  },
  argTypes: {
    disabled: { control: "boolean" },
    container: { control: false },
  },
  args: { disabled: false },
} satisfies Meta<typeof Portal>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A note pinned to the bottom of the page: it is a child of `<body>`, not of the story. */
export const Default = {
  render: (args) => (
    <div className="overflow-hidden w-72 h-24 border border-dashed rounded p-3">
      <Text as="p" fontSize="sm">
        This box clips its content. The note below the story is declared inside it, and rendered
        into the body.
      </Text>
      <Portal {...args}>
        <div
          role="note"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded border px-3 py-2 text-sm bg-[var(--mild-background)] text-[var(--mild-foreground)]"
        >
          Rendered through a Portal
        </div>
      </Portal>
    </div>
  ),
} satisfies Story;

function ContainerDemo() {
  const target = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  return (
    <div className="flex gap-6 items-start">
      <Card>
        <CardBody>
          <Text as="p" fontSize="sm" className="mb-3">
            The button lives here; its count renders in the other card.
          </Text>
          <Button size="sm" onClick={() => setCount((value) => value + 1)}>
            Add one
          </Button>
          <Portal container={() => target.current}>
            <Text as="p" fontSize="sm">
              Count: {count}
            </Text>
          </Portal>
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <div ref={target} data-testid="portal-target" />
        </CardBody>
      </Card>
    </div>
  );
}

/** `container` picks the destination: here, the second card. */
export const CustomContainer = {
  name: "Custom container",
  render: () => <ContainerDemo />,
} satisfies Story;

/** `disabled` renders the children where they are declared. */
export const Disabled = {
  args: { disabled: true },
  render: (args) => (
    <div className="overflow-hidden w-72 border border-dashed rounded p-3">
      <Portal {...args}>
        <Text as="p" fontSize="sm">
          Rendered in place
        </Text>
      </Portal>
    </div>
  ),
} satisfies Story;
