import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Text,
  type MenuProps,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/Menu",
  component: Menu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A menu button and its menu (`role="menu"`), per the [WAI-ARIA APG menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/) and [menu](https://www.w3.org/WAI/ARIA/apg/patterns/menu/) patterns: Enter, Space and ArrowDown open it on the first item (ArrowUp on the last), ArrowDown / ArrowUp move and wrap, Home / End jump, typing moves to the next item starting with the typed text, Enter activates and closes, Space toggles checkbox and radio items in place, ArrowRight opens a submenu and ArrowLeft closes it, Escape closes the innermost menu, Tab closes and moves on. Behaviour from `@mild-ui/primitives/menu`; keyboard contract: `packages/test-cases/src/keyboard/menu.keys.ts`, run on React and Vue.',
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["bottom-start", "bottom", "bottom-end", "top-start", "right-start"],
    },
    loop: { control: "boolean" },
    onOpenChange: { action: "openChange" },
  },
  args: { placement: "bottom-start", loop: true },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

function EditorMenu(props: MenuProps) {
  const [grid, setGrid] = useState(true);
  const [size, setSize] = useState("medium");
  const [last, setLast] = useState("nothing yet");
  return (
    <div className="flex flex-col items-start gap-3">
      <Menu {...props}>
        <MenuTrigger>
          <Button variant="outline">Actions</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuLabel>File</MenuLabel>
          <MenuItem shortcut="⌘R" onSelect={() => setLast("rename")}>
            Rename
          </MenuItem>
          <MenuItem shortcut="⌘D" onSelect={() => setLast("duplicate")}>
            Duplicate
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onSelect={() => setLast("email")}>Email</MenuItem>
              <MenuItem onSelect={() => setLast("copy link")}>Copy link</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Show grid
          </MenuCheckboxItem>
          <MenuRadioGroup label="Size" value={size} onValueChange={setSize}>
            <MenuRadioItem value="small">Small</MenuRadioItem>
            <MenuRadioItem value="medium">Medium</MenuRadioItem>
            <MenuRadioItem value="large">Large</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem destructive onSelect={() => setLast("delete")}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <Text as="p" fontSize="sm" color="muted">
        Last action: {last}. Grid {grid ? "on" : "off"}, size {size}.
      </Text>
    </div>
  );
}

export const Default = {
  render: (args) => <EditorMenu {...args} />,
} satisfies Story;

/** Open: items, a submenu, a checkbox item, a radio group, a destructive item. */
export const Open = {
  render: (args) => (
    <div className="h-96">
      <EditorMenu {...args} defaultOpen />
    </div>
  ),
} satisfies Story;
