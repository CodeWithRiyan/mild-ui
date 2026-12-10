import type { Meta, StoryObj } from "@storybook/vue3";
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
} from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof ContextMenu> = {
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
  argTypes: { "onUpdate:open": { action: "update:open" } },
};

export default meta;

type Story = StoryObj<typeof ContextMenu>;

export const Default: Story = {
  render: () => ({
    components: {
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
    },
    setup: () => ({ ruler: ref(false), last: ref("nothing yet") }),
    template: `
      <ContextMenu>
        <ContextMenuTrigger outlined class="w-80 h-40 flex flex-col items-center justify-center gap-2">
          <Text as="p">Right-click in this area</Text>
          <Text as="p" font-size="sm" color="muted">Last action: {{ last }}. Ruler {{ ruler ? "on" : "off" }}.</Text>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Canvas actions">
          <MenuItem shortcut="⌘X" @select="last = 'cut'">Cut</MenuItem>
          <MenuItem shortcut="⌘C" @select="last = 'copy'">Copy</MenuItem>
          <MenuItem shortcut="⌘V" @select="last = 'paste'">Paste</MenuItem>
          <MenuSub>
            <MenuSubTrigger>Arrange</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem @select="last = 'bring to front'">Bring to front</MenuItem>
              <MenuItem @select="last = 'send to back'">Send to back</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem v-model:checked="ruler">Show ruler</MenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    `,
  }),
};
