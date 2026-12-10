import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  MenuCheckboxItem,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  Text,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A menu that opens at the pointer on a right click in its trigger area, or at the focused element with the menu key or Shift+F10. It is a Menu: the same items, submenus and keyboard (see Overlay/Menu), from `@mild-ui/primitives/menu`. Escape gives focus back to where it was.",
      },
    },
  },
  argTypes: { onOpenChange: { action: "openChange" } },
} satisfies Meta<typeof ContextMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

function Canvas() {
  const [ruler, setRuler] = useState(false);
  const [last, setLast] = useState("nothing yet");
  return (
    <ContextMenu>
      <ContextMenuTrigger
        outlined
        className="w-80 h-40 flex flex-col items-center justify-center gap-2"
      >
        <Text as="p">Right-click in this area</Text>
        <Text as="p" fontSize="sm" color="muted">
          Last action: {last}. Ruler {ruler ? "on" : "off"}.
        </Text>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Canvas actions">
        <MenuItem shortcut="⌘X" onSelect={() => setLast("cut")}>
          Cut
        </MenuItem>
        <MenuItem shortcut="⌘C" onSelect={() => setLast("copy")}>
          Copy
        </MenuItem>
        <MenuItem shortcut="⌘V" onSelect={() => setLast("paste")}>
          Paste
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger>Arrange</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem onSelect={() => setLast("bring to front")}>Bring to front</MenuItem>
            <MenuItem onSelect={() => setLast("send to back")}>Send to back</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuCheckboxItem checked={ruler} onCheckedChange={setRuler}>
          Show ruler
        </MenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export const Default = {
  render: () => <Canvas />,
} satisfies Story;
